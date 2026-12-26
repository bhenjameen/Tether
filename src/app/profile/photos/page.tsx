"use client";
import React, { useState, useEffect, useRef } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";

const MAX_PHOTOS = 6;

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePhotosPage() {
  const { status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/profile/me")
        .then((res) => res.json())
        .then((data) => {
          if (data && !data.error) {
            const loaded = Array.isArray(data.profile?.images) ? data.profile.images : [];
            if (loaded.length === 0 && data.image) {
              setImages([data.image]);
            } else {
              setImages(loaded);
            }
          }
        })
        .catch(() => showToast("Failed to load photos", "error"))
        .finally(() => setIsLoading(false));
    }
  }, [status, router, showToast]);

  const persistImages = async (nextImages: string[], successMessage: string) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: nextImages }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not update photos", "error");
        return false;
      }
      setImages(nextImages);
      showToast(successMessage, "success");
      router.refresh();
      return true;
    } catch {
      showToast("Failed to save photos", "error");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (images.length >= MAX_PHOTOS) {
      showToast(`Maximum ${MAX_PHOTOS} photos allowed`, "warning");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      await persistImages([...images, compressed], "Photo uploaded!");
    } catch {
      showToast("Could not process image file", "error");
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PHOTOS) {
      showToast(`Maximum ${MAX_PHOTOS} photos allowed`, "warning");
      return;
    }
    const ok = await persistImages([...images, trimmed], "Photo added!");
    if (ok) setImageUrlInput("");
  };

  const handleSetPrimary = async (index: number) => {
    if (index === 0) return;
    const reordered = [images[index], ...images.filter((_, i) => i !== index)];
    await persistImages(reordered, "Primary profile photo updated!");
  };

  const handleRemove = async (index: number) => {
    const next = images.filter((_, i) => i !== index);
    await persistImages(next, "Photo removed");
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-24 px-6">
      <Navbar />
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
              My Photos
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Upload up to {MAX_PHOTOS} photos. Your first photo is your main profile picture.
            </p>
          </div>
          <Link
            href="/profile/edit"
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            Edit Details
          </Link>
        </div>

        {/* Upload / Add Controls */}
        <div className="glass-panel p-6 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={isSaving || images.length >= MAX_PHOTOS}
              onClick={() => fileInputRef.current?.click()}
              className="btn-primary px-6 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Upload Photo from Device"}
            </button>
            <span className="text-xs text-slate-400 self-center">
              {images.length}/{MAX_PHOTOS} photos used
            </span>
          </div>

          <form onSubmit={handleAddUrl} className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-white/5">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste an image URL (https://...)"
              className="flex-1 bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              disabled={isSaving || !imageUrlInput.trim() || images.length >= MAX_PHOTOS}
              className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-sm font-semibold text-white disabled:opacity-50"
            >
              Add URL
            </button>
          </form>
        </div>

        {/* Photo Grid */}
        {images.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {images.map((src, idx) => (
              <div
                key={`${idx}-${src.slice(0, 32)}`}
                className="glass-panel overflow-hidden border border-white/10 flex flex-col"
              >
                <div className="relative aspect-[4/5] bg-slate-900">
                  <img
                    src={src}
                    alt={`Profile photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-rose-600 text-[10px] font-bold uppercase tracking-wider text-white shadow">
                      Primary
                    </span>
                  )}
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  {idx !== 0 ? (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => handleSetPrimary(idx)}
                      className="text-xs font-medium text-amber-400 hover:text-amber-300 disabled:opacity-50"
                    >
                      Set Primary
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500">Main photo</span>
                  )}
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => handleRemove(idx)}
                    className="text-xs font-medium text-rose-400 hover:text-rose-300 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-panel p-12 text-center border-dashed border border-white/10">
            <p className="text-slate-400 text-sm">
              You haven&apos;t added any photos yet. Upload one above so matches can see you!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

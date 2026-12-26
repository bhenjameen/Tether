"use client";
import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";

const LOCATIONS = [
  "Lagos",
  "Abuja",
  "Port Harcourt",
  "Kano",
  "Ibadan",
  "Enugu",
  "Benin City",
  "Owerri",
  "Kaduna",
  "Calabar",
  "Jos",
  "Asaba",
  "Diaspora - UK",
  "Diaspora - US / Canada",
  "Other",
];

const LOOKING_FOR_OPTIONS = [
  "Serious Relationship",
  "Marriage",
  "Friendship & Vibes",
  "Casual Dating",
  "Still Figuring It Out",
];

const SUGGESTED_INTERESTS = [
  "Travel",
  "Music",
  "Foodie",
  "Tech",
  "Fitness",
  "Art",
  "Fashion",
  "Movies",
  "Books",
  "Faith",
  "Entrepreneurship",
  "Cooking",
  "Photography",
  "Dancing",
];

export default function EditProfilePage() {
  const { status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [gender, setGender] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState("");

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
            setFullName(data.fullName || "");
            setBirthday(data.profile?.birthday || "");
            setGender(data.profile?.gender || "");
            setLookingFor(data.profile?.lookingFor || "");
            setLocation(data.profile?.location || "");
            setBio(data.profile?.bio || "");
            setInterests(Array.isArray(data.profile?.interests) ? data.profile.interests : []);
          }
        })
        .catch(() => showToast("Failed to load profile", "error"))
        .finally(() => setIsLoading(false));
    }
  }, [status, router, showToast]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag)
        ? prev.filter((item) => item !== tag)
        : prev.length < 12
        ? [...prev, tag]
        : prev
    );
  };

  const handleAddCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!interests.includes(trimmed) && interests.length < 12) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/profile/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          birthday,
          gender,
          lookingFor,
          location,
          bio,
          interests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not update profile", "error");
      } else {
        showToast("Profile updated!", "success");
        router.refresh();
      }
    } catch {
      showToast("Something went wrong saving your profile", "error");
    } finally {
      setIsSaving(false);
    }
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
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
              Edit Profile
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Keep your details authentic so the right people find you.
            </p>
          </div>
          <Link
            href="/profile/photos"
            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs sm:text-sm font-medium text-slate-200 transition-colors whitespace-nowrap"
          >
            Manage Photos
          </Link>
        </div>

        <form onSubmit={handleSave} className="glass-panel p-6 sm:p-8 space-y-6 border border-white/10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                placeholder="Your display name"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Birthday (18+)</label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
              >
                <option value="">Select gender</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
              >
                <option value="">Select city / region</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">Looking For</label>
            <select
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
            >
              <option value="">Select relationship intent</option>
              {LOOKING_FOR_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-medium text-slate-300">About Me</label>
              <span className="text-[11px] text-slate-500">{bio.length}/600</span>
            </div>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={600}
              className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500 resize-none"
              placeholder="Tell matches about your vibe, hobbies, and what matters to you..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-3">
              Interests ({interests.length}/12)
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {SUGGESTED_INTERESTS.map((tag) => {
                const active = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-rose-500/20 border-rose-500/60 text-rose-300"
                        : "bg-slate-900/60 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomInterest();
                  }
                }}
                placeholder="Add another interest..."
                className="flex-1 bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
              />
              <button
                type="button"
                onClick={handleAddCustomInterest}
                className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold text-white"
              >
                Add
              </button>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-5 py-2.5 rounded-full border border-white/10 text-sm text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn-primary px-8 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

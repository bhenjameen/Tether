"use client";
import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/context/ToastContext";

export default function SettingsPage() {
  const { status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [hasPassword, setHasPassword] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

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
            setEmail(data.email || "");
            setHasPassword(!!data.hasPassword);
          }
        })
        .catch(() => showToast("Failed to load account settings", "error"))
        .finally(() => setIsLoading(false));
    }
  }, [status, router, showToast]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    if (newPassword.length < 8) {
      showToast("Password must be at least 8 characters", "warning");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not update password", "error");
      } else {
        showToast("Password updated!", "success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setHasPassword(true);
      }
    } catch {
      showToast("Something went wrong", "error");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirm !== "DELETE") {
      showToast('Type "DELETE" to confirm', "warning");
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "DELETE" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to delete account", "error");
        setIsDeleting(false);
      } else {
        await signOut({ redirect: false });
        showToast("Your account has been deleted", "info");
        router.push("/");
      }
    } catch {
      showToast("Something went wrong", "error");
      setIsDeleting(false);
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
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
            Account Settings
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your security, privacy, and Tether account preferences.
          </p>
        </div>

        {/* Account Summary */}
        <div className="glass-panel p-6 border border-white/10 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Account</h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs text-slate-500">Email Address</p>
              <p className="text-sm font-medium text-white">{email}</p>
            </div>
            <Link
              href="/profile/edit"
              className="text-xs font-semibold text-rose-400 hover:text-rose-300"
            >
              Edit Public Profile →
            </Link>
          </div>
        </div>

        {/* Password Update */}
        <form onSubmit={handlePasswordChange} className="glass-panel p-6 border border-white/10 space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            {hasPassword ? "Change Password" : "Set a Password"}
          </h2>

          {hasPassword && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                placeholder="••••••••"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                placeholder="At least 8 characters"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="btn-primary px-6 py-2.5 text-sm font-bold disabled:opacity-50"
          >
            {isUpdatingPassword ? "Updating..." : "Update Password"}
          </button>
        </form>

        {/* Danger Zone */}
        <form onSubmit={handleDeleteAccount} className="glass-panel p-6 border border-rose-500/20 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-rose-400">Danger Zone</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deleting your account permanently removes your profile, photos, notifications, and messages. Type <span className="font-bold text-white">DELETE</span> below to confirm.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder='Type "DELETE"'
              className="flex-1 bg-slate-900/60 border border-rose-500/30 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              disabled={isDeleting || deleteConfirm !== "DELETE"}
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-sm font-bold text-white disabled:opacity-40 transition-colors"
            >
              {isDeleting ? "Deleting..." : "Delete Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

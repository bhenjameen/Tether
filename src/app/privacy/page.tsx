import React from "react";
import Navbar from "@/components/Navbar";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-24 px-6">
      <Navbar />
      <div className="max-w-3xl mx-auto glass-panel p-8 sm:p-10 border border-white/10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500 mt-2">Last updated: December 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            When you create a Tether account, we collect the information you provide—such as your name, email address, profile bio, location, gender, relationship preferences, interests, and uploaded photos. If you sign in with Google, we receive your basic Google profile name, email, and avatar image.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">2. How We Use Your Data</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            We use your information to display your public dating profile to other Tether members, power search and discovery filters, deliver messages and notifications, and keep your account secure. We never sell your personal information or expose your email address on public profile cards.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">3. Data Control & Account Deletion</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            You can update your profile details or photos at any time from Edit Profile and My Photos, or permanently delete your account and messages from Account Settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">4. Contact</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            If you have privacy questions or data removal requests, please reach out through our Contact or Support page.
          </p>
        </section>
      </div>
    </div>
  );
}

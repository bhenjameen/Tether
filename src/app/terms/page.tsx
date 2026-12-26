import React from "react";
import Navbar from "@/components/Navbar";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-24 px-6">
      <Navbar />
      <div className="max-w-3xl mx-auto glass-panel p-8 sm:p-10 border border-white/10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500 mt-2">Last updated: December 2026</p>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">1. Eligibility</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            You must be at least 18 years old to register for or use Tether. By creating an account, you confirm that all profile details you provide are truthful and belong to you.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">2. Community Conduct & Safety</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Respect everyone on Tether. Harassment, hate speech, impersonation, catfishing, spamming, solicitation, or requesting money from other members is strictly prohibited and may result in immediate account removal.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">3. Your Content</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            You retain ownership of the photos and text you post on Tether, and grant us permission to display them within the service to operate your profile and matches.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-white">4. Account Termination</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            You may delete your account anytime in Settings. We reserve the right to suspend accounts that violate these Terms or compromise community safety.
          </p>
        </section>
      </div>
    </div>
  );
}

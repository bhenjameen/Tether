import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

const FAQS = [
  {
    q: "How do I update my profile details or photos?",
    a: "Sign in, open Menu in the top-right (or bottom bar on mobile), and choose Edit Profile or My Photos.",
  },
  {
    q: "I forgot my password. How do I reset it?",
    a: "Use the Forgot? link on the Sign In page to request a password reset link for your registered email.",
  },
  {
    q: "How can I stay safe while meeting people online?",
    a: "Keep conversations inside Tether until you trust someone, verify via video call before meeting, meet in busy public places, and never send money to anyone you meet online.",
  },
  {
    q: "How do I delete my Tether account?",
    a: "Go to Menu → Settings and scroll to the Danger Zone section to permanently delete your account.",
  },
];

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-24 px-6">
      <Navbar />
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
            Help & Support
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            Quick answers to common questions about your Tether account and safety.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="glass-panel p-6 border border-white/10 space-y-2">
              <h2 className="text-base font-bold text-white">{item.q}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="glass-panel p-6 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white">Still need help?</h3>
            <p className="text-xs text-slate-400 mt-1">Reach out directly via our Contact form.</p>
          </div>
          <Link href="/contact" className="btn-primary px-6 py-2.5 text-sm font-bold whitespace-nowrap">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

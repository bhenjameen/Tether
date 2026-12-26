import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 pt-28 pb-24 px-6">
      <Navbar />
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="space-y-3">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-amber-400">
            About Tether
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed">
            Tether is a modern dating platform built for meaningful connections—designed for singles across Nigeria and the diaspora who want real conversations without clutter or paywalls.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 border border-white/10 space-y-2">
            <h2 className="text-lg font-bold text-rose-300">Authentic Profiles</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Share your real story, interests, and relationship goals so matches get to know the real you before saying hello.
            </p>
          </div>
          <div className="glass-panel p-6 border border-white/10 space-y-2">
            <h2 className="text-lg font-bold text-amber-300">Open Communication</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Browse singles freely, search by city or vibe, and connect through real-time messaging built for genuine chemistry.
            </p>
          </div>
        </div>

        <div className="glass-panel p-8 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">Ready to meet someone real?</h3>
            <p className="text-sm text-slate-400 mt-1">Create your free Tether account in under a minute.</p>
          </div>
          <Link href="/register" className="btn-primary px-6 py-2.5 text-sm font-bold whitespace-nowrap">
            Join Free
          </Link>
        </div>
      </div>
    </div>
  );
}

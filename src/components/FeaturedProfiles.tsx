"use client";
import ProfileCard from './ProfileCard';
import React, { useState } from 'react';
import ProfileModal from './ProfileModal';
import { SAMPLE_PROFILES } from '@/lib/sample-profiles';

export default function FeaturedProfiles() {
    const [selectedProfile, setSelectedProfile] = useState<any>(null);

    return (
        <section className="pt-10 pb-20 px-6 w-full max-w-7xl mx-auto">
            <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-4">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-amber-400">
                        Active Singles
                    </span> Near You
                </h2>
                <p className="text-slate-400 text-base md:text-xl max-w-2xl mx-auto">
                    Join thousands of people looking for their perfect connection.
                    Here are just a few of the people online right now.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 px-6 xl:px-20 place-items-center">
                {SAMPLE_PROFILES.map((profile) => (
                    <ProfileCard
                        key={profile.id}
                        profile={{
                            ...profile,
                            onClick: () => setSelectedProfile(profile)
                        }}
                    />
                ))}
            </div>

            <ProfileModal
                profile={selectedProfile}
                isOpen={!!selectedProfile}
                onClose={() => setSelectedProfile(null)}
            />
        </section>
    );
}

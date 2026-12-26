"use client";
import React, { Suspense, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import ChatInterface from '@/components/ChatInterface';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';

function MessagesContent() {
    const { status } = useSession();
    const isLoggedIn = status === 'authenticated';
    const router = useRouter();
    const searchParams = useSearchParams();
    const chatId = searchParams.get('chat');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    if (!isLoggedIn) return null;

    return (
        <div className="min-h-screen pt-32">
            <Navbar />
            <div className="max-w-7xl mx-auto h-[calc(100vh-128px)] md:h-[calc(100vh-160px)]">
                <ChatInterface initialChatId={chatId} />
            </div>
        </div>
    );
}

export default function MessagesPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
                </div>
            }
        >
            <MessagesContent />
        </Suspense>
    );
}

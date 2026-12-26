"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import Pusher from 'pusher-js';

interface MessageContextType {
    unreadCount: number;
    setUnreadCount: (count: number) => void;
    incrementUnread: () => void;
    decrementUnread: () => void;
    markAllAsRead: () => void;
    refreshUnread: () => Promise<void>;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export function MessageProvider({ children }: { children: ReactNode }) {
    const { data: session } = useSession();
    const [unreadCount, setUnreadCount] = useState(0);

    const refreshUnread = useCallback(async () => {
        if (!session?.user?.id) return;
        try {
            const response = await fetch('/api/messages');
            const conversations = await response.json();
            if (Array.isArray(conversations)) {
                const count = conversations.reduce(
                    (sum: number, c: any) => sum + (typeof c.unreadCount === 'number' ? c.unreadCount : 0),
                    0
                );
                setUnreadCount(count);
            }
        } catch (error) {
            console.error('Failed to fetch initial message count');
        }
    }, [session?.user?.id]);

    useEffect(() => {
        const userId = session?.user?.id;
        if (!userId) {
            setUnreadCount(0);
            return;
        }

        refreshUnread();

        const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
        const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
        if (!pusherKey || !pusherCluster) {
            return;
        }

        let pusher: Pusher | null = null;
        try {
            pusher = new Pusher(pusherKey, { cluster: pusherCluster });
            const channel = pusher.subscribe(`user-${userId}`);
            channel.bind('notification', (payload: { type?: string }) => {
                if (payload?.type === 'message') {
                    setUnreadCount(prev => prev + 1);
                }
            });

            return () => {
                channel.unbind_all();
                channel.unsubscribe();
                pusher?.disconnect();
            };
        } catch (error) {
            console.warn('Pusher message subscription skipped:', error);
            pusher?.disconnect();
        }
    }, [session?.user?.id, refreshUnread]);

    const incrementUnread = useCallback(() => setUnreadCount(prev => prev + 1), []);
    const decrementUnread = useCallback(() => setUnreadCount(prev => Math.max(0, prev - 1)), []);
    const markAllAsRead = useCallback(() => setUnreadCount(0), []);

    return (
        <MessageContext.Provider value={{
            unreadCount,
            setUnreadCount,
            incrementUnread,
            decrementUnread,
            markAllAsRead,
            refreshUnread
        }}>
            {children}
        </MessageContext.Provider>
    );
}

export function useMessages() {
    const context = useContext(MessageContext);
    if (context === undefined) {
        throw new Error('useMessages must be used within a MessageProvider');
    }
    return context;
}

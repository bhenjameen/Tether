"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import Pusher from 'pusher-js';

interface NotificationContextType {
    unreadCount: number;
    setUnreadCount: (count: number) => void;
    decrementUnread: () => void;
    markAllAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { data: session } = useSession();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const userId = session?.user?.id;
        if (!userId) {
            setUnreadCount(0);
            return;
        }

        const fetchUnread = async () => {
            try {
                const response = await fetch('/api/notifications');
                const data = await response.json();
                if (Array.isArray(data)) {
                    const count = data.filter((n: any) => !n.isRead).length;
                    setUnreadCount(count);
                }
            } catch (error) {
                console.error('Failed to fetch initial notification count');
            }
        };

        fetchUnread();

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
                if (payload?.type !== 'message') {
                    setUnreadCount(prev => prev + 1);
                }
            });

            return () => {
                channel.unbind_all();
                channel.unsubscribe();
                pusher?.disconnect();
            };
        } catch (error) {
            console.warn('Pusher notification subscription skipped:', error);
            pusher?.disconnect();
        }
    }, [session?.user?.id]);

    const decrementUnread = useCallback(() => setUnreadCount(prev => Math.max(0, prev - 1)), []);
    const markAllAsRead = useCallback(() => setUnreadCount(0), []);

    return (
        <NotificationContext.Provider value={{
            unreadCount,
            setUnreadCount,
            decrementUnread,
            markAllAsRead
        }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}

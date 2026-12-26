import PusherClient from 'pusher-js';

const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

export const isPusherClientConfigured = Boolean(pusherKey && pusherCluster);

export const pusherClient: PusherClient | null =
  typeof window !== 'undefined' && pusherKey && pusherCluster
    ? new PusherClient(pusherKey, {
        cluster: pusherCluster,
      })
    : null;

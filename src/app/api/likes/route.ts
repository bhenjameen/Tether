import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { triggerPusherEvent } from "@/lib/pusher-server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentUserId = session.user.id;

  try {
    const [likes, matches] = await Promise.all([
      prisma.like.findMany({
        where: { fromUserId: currentUserId },
        select: { toUserId: true, type: true },
      }),
      prisma.match.findMany({
        where: {
          OR: [{ user1Id: currentUserId }, { user2Id: currentUserId }],
        },
        select: { user1Id: true, user2Id: true },
      }),
    ]);

    return NextResponse.json({
      likedIds: likes.filter((l) => l.type === "LIKE").map((l) => l.toUserId),
      passedIds: likes.filter((l) => l.type === "PASS").map((l) => l.toUserId),
      matchedIds: matches.map((m) => (m.user1Id === currentUserId ? m.user2Id : m.user1Id)),
    });
  } catch (error) {
    console.error("Fetch likes error:", error);
    return NextResponse.json({ error: "Failed to fetch likes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentUserId = session.user.id;
  const currentUserName = session.user.name || "Someone";

  try {
    const body = await request.json();
    const targetUserId = String(body?.targetUserId || "").trim();
    const action = body?.action === "PASS" ? "PASS" : "LIKE";

    if (!targetUserId || targetUserId === currentUserId) {
      return NextResponse.json({ error: "Invalid target user" }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, fullName: true },
    });

    // Gracefully handle sample preview cards (101..116)
    if (!targetUser) {
      return NextResponse.json({
        ok: true,
        action,
        matched: false,
        sample: true,
      });
    }

    await prisma.like.upsert({
      where: {
        fromUserId_toUserId: {
          fromUserId: currentUserId,
          toUserId: targetUserId,
        },
      },
      update: { type: action },
      create: {
        fromUserId: currentUserId,
        toUserId: targetUserId,
        type: action,
      },
    });

    if (action === "PASS") {
      return NextResponse.json({ ok: true, action: "PASS", matched: false });
    }

    // Check if the other user already liked the current user
    const reciprocalLike = await prisma.like.findUnique({
      where: {
        fromUserId_toUserId: {
          fromUserId: targetUserId,
          toUserId: currentUserId,
        },
      },
      select: { type: true },
    });

    if (reciprocalLike?.type === "LIKE") {
      const [user1Id, user2Id] = [currentUserId, targetUserId].sort();
      await prisma.match.upsert({
        where: { user1Id_user2Id: { user1Id, user2Id } },
        update: {},
        create: { user1Id, user2Id },
      });

      const targetName = targetUser.fullName || "someone";

      const [myNotif, theirNotif] = await Promise.all([
        prisma.notification.create({
          data: {
            userId: currentUserId,
            type: "match",
            message: `It's a match! You and ${targetName} liked each other.`,
          },
        }),
        prisma.notification.create({
          data: {
            userId: targetUserId,
            type: "match",
            message: `It's a match! You and ${currentUserName} liked each other.`,
          },
        }),
      ]);

      await Promise.all([
        triggerPusherEvent(`user-${currentUserId}`, "notification", myNotif),
        triggerPusherEvent(`user-${targetUserId}`, "notification", theirNotif),
      ]);

      return NextResponse.json({ ok: true, action: "LIKE", matched: true });
    }

    // One-way like notification
    const likeNotif = await prisma.notification.create({
      data: {
        userId: targetUserId,
        type: "like",
        message: `${currentUserName} liked your profile!`,
      },
    });

    await triggerPusherEvent(`user-${targetUserId}`, "notification", likeNotif);

    return NextResponse.json({ ok: true, action: "LIKE", matched: false });
  } catch (error: any) {
    console.error("Like/Pass error:", error);
    if (error?.code === "P2021") {
      return NextResponse.json(
        { error: "Likes table not initialized yet. Run prisma db push." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Failed to save interaction" }, { status: 500 });
  }
}

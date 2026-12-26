import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const currentUserId = session.user.id;

  try {
    const body = await request.json();
    const targetUserId = String(body?.targetUserId || "").trim();

    if (!targetUserId || targetUserId === currentUserId) {
      return NextResponse.json({ error: "Invalid chat recipient" }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "This is a preview profile. Register or chat with a real member!" },
        { status: 404 }
      );
    }

    // Look for an existing 1-on-1 conversation between these two users
    const candidates = await prisma.conversation.findMany({
      where: {
        AND: [
          { participants: { some: { id: currentUserId } } },
          { participants: { some: { id: targetUserId } } },
        ],
      },
      include: {
        participants: {
          select: { id: true },
        },
      },
    });

    const existing = candidates.find((c) => c.participants.length === 2);
    if (existing) {
      return NextResponse.json({ conversationId: existing.id });
    }

    const created = await prisma.conversation.create({
      data: {
        participants: {
          connect: [{ id: currentUserId }, { id: targetUserId }],
        },
      },
      select: { id: true },
    });

    return NextResponse.json({ conversationId: created.id }, { status: 201 });
  } catch (error) {
    console.error("Create conversation error:", error);
    return NextResponse.json({ error: "Failed to start conversation" }, { status: 500 });
  }
}

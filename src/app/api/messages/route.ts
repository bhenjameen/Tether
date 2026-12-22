import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: { id: session.user.id }
        }
      },
      include: {
        participants: {
          select: {
            id: true,
            fullName: true,
            image: true,
          }
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      },
      orderBy: { updatedAt: "desc" }
    });

    return NextResponse.json(conversations);
  } catch (error) {
    console.error("Fetch conversations error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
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
    const { conversationId, text, image } = await request.json();

    if (!conversationId || (!text?.trim() && !image)) {
      return NextResponse.json({ error: "Invalid message payload" }, { status: 400 });
    }

    // Verify caller is a participant in this conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        participants: {
          some: { id: currentUserId }
        }
      },
      include: {
        participants: {
          select: { id: true }
        }
      }
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found or access denied" }, { status: 403 });
    }

    const recipient = conversation.participants.find((p) => p.id !== currentUserId);
    if (!recipient) {
      return NextResponse.json({ error: "Recipient not found in conversation" }, { status: 400 });
    }

    // Create message in DB
    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: currentUserId,
        receiverId: recipient.id,
        text: text?.trim() || null,
        image: image || null
      }
    });

    // Update conversation timestamp
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() }
    });

    // Trigger Realtime update via Pusher
    await pusherServer.trigger(
      `conversation-${conversationId}`,
      "new-message",
      message
    );

    // Trigger Realtime notification for recipient
    await pusherServer.trigger(
      `user-${recipient.id}`,
      "notification",
      {
        type: "message",
        message: `${currentUserName} sent you a message`
      }
    );

    return NextResponse.json(message);
  } catch (error) {
    console.error("Post message error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { SAMPLE_PROFILES } from "@/lib/sample-profiles";

const FALLBACK_AVATAR = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500";

export async function GET() {
  const session = await auth();

  try {
    // Fetch public-safe profile fields (exclude current user if logged in)
    const profiles = await prisma.user.findMany({
      where: {
        ...(session?.user?.id ? { id: { not: session.user.id } } : {}),
        profile: { isNot: null }
      },
      select: {
        id: true,
        fullName: true,
        image: true,
        profile: {
          select: {
            bio: true,
            gender: true,
            lookingFor: true,
            interests: true,
            location: true,
            birthday: true,
            images: true,
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const calculateAge = (birthday: Date | null) => {
      if (!birthday) return 21;
      const ageDifMs = Date.now() - birthday.getTime();
      const ageDate = new Date(ageDifMs);
      return Math.abs(ageDate.getUTCFullYear() - 1970);
    };

    const formattedProfiles = profiles.map((user) => {
      const primaryImage = user.profile?.images?.[0] || user.image;
      return {
        id: user.id,
        name: user.fullName || "Tether User",
        age: calculateAge(user.profile?.birthday || null),
        location: user.profile?.location || "Nigeria",
        gender: user.profile?.gender || "not specified",
        lookingFor: user.profile?.lookingFor || "Meaningful Connection",
        interests: user.profile?.interests || [],
        image: primaryImage || FALLBACK_AVATAR,
        bio: user.profile?.bio || "No bio yet.",
        isVerified: false,
        hasPhoto: !!primaryImage
      };
    });

    if (formattedProfiles.length === 0) {
      return NextResponse.json(SAMPLE_PROFILES);
    }

    return NextResponse.json(formattedProfiles);
  } catch (error) {
    console.error("Fetch profiles error:", error);
    return NextResponse.json(SAMPLE_PROFILES);
  }
}

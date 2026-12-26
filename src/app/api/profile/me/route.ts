import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

const MAX_IMAGES = 6;
const MAX_DATA_URL_LENGTH = 450_000; // ~330KB binary after base64

function isValidImageSource(src: string): boolean {
  if (typeof src !== "string") return false;
  const trimmed = src.trim();
  if (trimmed.startsWith("data:image/")) {
    return trimmed.length <= MAX_DATA_URL_LENGTH;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        image: true,
        password: true,
        profile: {
          select: {
            bio: true,
            gender: true,
            lookingFor: true,
            interests: true,
            images: true,
            location: true,
            birthday: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName || "",
      image: user.image,
      hasPassword: !!user.password,
      profile: {
        bio: user.profile?.bio || "",
        gender: user.profile?.gender || "",
        lookingFor: user.profile?.lookingFor || "",
        interests: user.profile?.interests || [],
        images: user.profile?.images || [],
        location: user.profile?.location || "",
        birthday: user.profile?.birthday
          ? user.profile.birthday.toISOString().split("T")[0]
          : "",
      },
    });
  } catch (error) {
    console.error("Fetch own profile error:", error);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      fullName,
      bio,
      gender,
      lookingFor,
      interests,
      location,
      birthday,
      images,
    } = body;

    let parsedBirthday: Date | null | undefined = undefined;
    if (birthday !== undefined) {
      if (!birthday) {
        parsedBirthday = null;
      } else {
        const d = new Date(birthday);
        if (Number.isNaN(d.getTime())) {
          return NextResponse.json({ error: "Invalid birthday date" }, { status: 400 });
        }
        const today = new Date();
        let age = today.getFullYear() - d.getFullYear();
        const m = today.getMonth() - d.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < d.getDate())) {
          age--;
        }
        if (age < 18) {
          return NextResponse.json({ error: "You must be at least 18 years old" }, { status: 400 });
        }
        parsedBirthday = d;
      }
    }

    let validatedImages: string[] | undefined = undefined;
    if (images !== undefined) {
      if (!Array.isArray(images) || images.length > MAX_IMAGES) {
        return NextResponse.json(
          { error: `You can upload up to ${MAX_IMAGES} photos.` },
          { status: 400 }
        );
      }
      const cleaned = images.map((s) => String(s).trim()).filter(Boolean);
      if (cleaned.some((s) => !isValidImageSource(s))) {
        return NextResponse.json(
          { error: "One or more photos are invalid or too large." },
          { status: 400 }
        );
      }
      validatedImages = cleaned;
    }

    const cleanedInterests =
      interests !== undefined && Array.isArray(interests)
        ? interests.map((i) => String(i).trim()).filter(Boolean).slice(0, 12)
        : undefined;

    const userUpdateData: { fullName?: string; image?: string | null } = {};
    if (typeof fullName === "string" && fullName.trim()) {
      userUpdateData.fullName = fullName.trim();
    }
    if (validatedImages !== undefined) {
      // Only store HTTP(S) URLs in User.image if short enough, or store primary image directly
      userUpdateData.image = validatedImages[0] ?? null;
    }

    const profileFields = {
      ...(bio !== undefined ? { bio: String(bio).trim().slice(0, 600) } : {}),
      ...(gender !== undefined ? { gender: String(gender).trim() || null } : {}),
      ...(lookingFor !== undefined ? { lookingFor: String(lookingFor).trim() || null } : {}),
      ...(location !== undefined ? { location: String(location).trim() || null } : {}),
      ...(parsedBirthday !== undefined ? { birthday: parsedBirthday } : {}),
      ...(cleanedInterests !== undefined ? { interests: cleanedInterests } : {}),
      ...(validatedImages !== undefined ? { images: validatedImages } : {}),
    };

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...userUpdateData,
        profile: {
          upsert: {
            create: {
              bio: profileFields.bio ?? "New member of the Tether family",
              gender: profileFields.gender ?? null,
              lookingFor: profileFields.lookingFor ?? null,
              location: profileFields.location ?? null,
              birthday: profileFields.birthday ?? null,
              interests: profileFields.interests ?? [],
              images: profileFields.images ?? [],
            },
            update: profileFields,
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        image: true,
        profile: true,
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}

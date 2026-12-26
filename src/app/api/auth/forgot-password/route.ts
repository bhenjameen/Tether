import { NextResponse } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json({ error: "Please enter your email address." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true, fullName: true },
    });

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL || "Tether <onboarding@resend.dev>";

    if (!resendKey) {
      return NextResponse.json(
        {
          message:
            "Password reset email delivery is not configured yet. Please contact Support if you need help accessing your account.",
          emailConfigured: false,
        },
        { status: 200 }
      );
    }

    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
      const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.verificationToken.deleteMany({
        where: { identifier: normalizedEmail },
      });

      await prisma.verificationToken.create({
        data: {
          identifier: normalizedEmail,
          token: hashedToken,
          expires,
        },
      });

      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.AUTH_URL ||
        "https://tether-two.vercel.app";
      const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(
        rawToken
      )}&email=${encodeURIComponent(normalizedEmail)}`;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: normalizedEmail,
          subject: "Reset your Tether password",
          html: `<p>Hi ${user.fullName || "there"},</p><p>Click the link below to reset your Tether password (valid for 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't request this, you can safely ignore this email.</p>`,
        }),
      });
    }

    return NextResponse.json({
      message: "If an account exists for that email, a password reset link has been sent.",
      emailConfigured: true,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Unable to process password reset request." }, { status: 500 });
  }
}

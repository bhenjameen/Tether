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
      const logoUrl = `${baseUrl}/logo.png`;
      const safeName = String(user.fullName || "there")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: normalizedEmail,
          subject: "Reset your Tether password",
          html: `
            <div style="background-color:#020617;padding:40px 16px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f8fafc;">
              <div style="max-width:480px;margin:0 auto;background-color:#0f172a;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:32px;text-align:center;">
                <img src="${logoUrl}" alt="Tether" width="56" height="56" style="display:block;margin:0 auto 12px;border-radius:12px;" />
                <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#fb7185;">Tether</h1>
                <p style="margin:0 0 24px;font-size:14px;color:#94a3b8;">Password Reset Request</p>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#e2e8f0;text-align:left;">
                  Hi ${safeName},<br /><br />
                  We received a request to reset the password for your Tether account. Click the button below to choose a new password (this link expires in 1 hour):
                </p>
                <a href="${resetUrl}" style="display:inline-block;padding:12px 28px;border-radius:9999px;background:linear-gradient(135deg,#e11d48,#f59e0b);color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;">
                  Reset Password
                </a>
                <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#64748b;text-align:left;word-break:break-all;">
                  If the button doesn't work, copy and paste this link:<br />
                  <a href="${resetUrl}" style="color:#fb7185;">${resetUrl}</a>
                </p>
                <p style="margin:20px 0 0;font-size:12px;color:#64748b;">
                  If you didn't request this, you can safely ignore this email.
                </p>
              </div>
            </div>
          `,
        }),
      });

      if (!emailRes.ok) {
        const errText = await emailRes.text().catch(() => "");
        console.error("Resend email error:", emailRes.status, errText);
      }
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

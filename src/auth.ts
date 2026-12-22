import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import authConfig from "./auth.config";

const baseAdapter = PrismaAdapter(prisma);

function mapUserForAdapter(user: any) {
  if (!user) return null;
  return {
    ...user,
    name: user.name ?? user.fullName ?? null,
  };
}

// Prisma User model uses `fullName` instead of `name`; map OAuth adapter calls and create an initial profile
const tetherAdapter: Adapter = {
  ...baseAdapter,
  createUser: async ({ id: _id, name, ...data }) => {
    const user = await prisma.user.create({
      data: {
        ...data,
        email: data.email.trim().toLowerCase(),
        fullName: name ?? null,
        profile: {
          create: {
            bio: "New member of the Tether family",
            ...(data.image ? { images: [data.image] } : {}),
          },
        },
      },
    });
    return mapUserForAdapter(user);
  },
  getUser: async (id) => {
    const user = await prisma.user.findUnique({ where: { id } });
    return mapUserForAdapter(user);
  },
  getUserByEmail: async (email) => {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    return mapUserForAdapter(user);
  },
  getUserByAccount: async (provider_providerAccountId) => {
    const account = await prisma.account.findUnique({
      where: { provider_providerAccountId },
      include: { user: true },
    });
    return mapUserForAdapter(account?.user ?? null);
  },
  updateUser: async ({ id, name, ...data }) => {
    const user = await prisma.user.update({
      where: { id },
      data: {
        ...data,
        ...(name !== undefined ? { fullName: name } : {}),
      },
    });
    return mapUserForAdapter(user);
  },
};

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: tetherAdapter,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.name = user.name ?? (user as any).fullName ?? token.name;
      }
      return token;
    },
  },
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            return null;
          }

          const email = String(credentials.email).trim().toLowerCase();
          const password = String(credentials.password);

          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (!user || !user.password) {
            console.warn(`[Auth] Credentials rejected: no user found or password missing for ${email}`);
            return null;
          }

          const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
          );

          if (!isPasswordCorrect) {
            console.warn(`[Auth] Credentials rejected: incorrect password for ${email}`);
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            name: user.fullName,
            image: user.image,
          };
        } catch (error) {
          console.error("[Auth] Database or bcrypt error during authorize:", error);
          // Return null rather than throwing so NextAuth gracefully reports invalid credentials instead of crashing with Configuration error
          return null;
        }
      },
    }),
  ],
});

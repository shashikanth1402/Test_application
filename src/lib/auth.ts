import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import type { NextAuthOptions } from "next-auth";
import { prisma } from "@/lib/prisma";

// Test accounts for development — remove in production
const TEST_ACCOUNTS = [
  { id: "test-student-1", name: "Test Student", email: "student@test.com", password: "test123", role: "student", image: null },
  { id: "test-admin-1",   name: "Admin User",   email: "admin@test.com",   password: "admin123", role: "admin",   image: null },
];

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      id: "credentials",
      name: "Test Account",
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const match = TEST_ACCOUNTS.find(
          (u) => u.email === credentials?.email && u.password === credentials?.password
        );
        return match ?? null;
      },
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async signIn({ user }) {
      // Upsert every user into DB so foreign keys work (testAttempts, etc.)
      if (!user.email) return true;
      try {
        const existing = await prisma.user.findUnique({ where: { email: user.email } });
        if (!existing) {
          await prisma.user.create({
            data: {
              id:    user.id,                                    // keep provider ID (e.g. "test-student-1")
              email: user.email,
              name:  user.name  ?? null,
              image: user.image ?? null,
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              role:  (user as any).role ?? "student",
            },
          });
        }
      } catch (e) {
        console.error("DB user sync failed:", e);
      }
      return true;
    },

    async jwt({ token, user }) {
      if (user) {
        // On first sign-in, resolve real DB id by email
        if (user.email) {
          try {
            const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
            token.id   = dbUser?.id   ?? user.id;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            token.role = dbUser?.role ?? (user as any).role ?? "student";
          } catch {
            token.id   = user.id;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            token.role = (user as any).role ?? "student";
          }
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id   = token.id   as string;
        session.user.role = token.role as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/en/login",
  },
};

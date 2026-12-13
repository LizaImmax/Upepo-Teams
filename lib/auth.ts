import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import { NextAuthOptions } from "next-auth";
import type { Provider } from "next-auth/providers/index";
import CredentialsProvider from "next-auth/providers/credentials";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";
import { LIMITS, clientIp, hit, reset } from "./ratelimit";
import bcrypt from "bcryptjs";

export type AppRole = "MEMBER" | "MENTOR" | "ADMIN" | "COMPANY";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      email?: string | null;
      name?: string | null;
      image?: string | null;
    };
  }
  interface User {
    id: string;
    role?: AppRole;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: AppRole;
  }
}

const githubId = process.env.GITHUB_ID;
const githubSecret = process.env.GITHUB_SECRET;
// Accept both spellings: .env.example historically used GOOGLE_ID.
const googleId = process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_SECRET;

/** OAuth providers that are actually configured (used to show/hide sign-in buttons). */
export const enabledOAuthProviders = {
  github: Boolean(githubId && githubSecret),
  google: Boolean(googleId && googleSecret),
};

const providers: Provider[] = [];

// Only register OAuth providers when their keys exist. Registering them with
// undefined credentials makes sign-in fail at runtime.
if (enabledOAuthProviders.github) {
  providers.push(GithubProvider({ clientId: githubId!, clientSecret: githubSecret! }));
}
if (enabledOAuthProviders.google) {
  providers.push(GoogleProvider({ clientId: googleId!, clientSecret: googleSecret! }));
}

providers.push(
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials, req) {
      if (!credentials?.email || !credentials?.password) return null;
      const email = credentials.email.trim().toLowerCase();

      // Slow down password guessing: per address and per IP.
      const ip = clientIp(req?.headers as Record<string, string> | undefined);
      const byIp = hit(`signin-ip:${ip}`, LIMITS.signinPerIp);
      const byEmail = hit(`signin-email:${email}`, LIMITS.signinPerEmail);
      if (!byIp.ok || !byEmail.ok) throw new Error("RateLimited");

      const user = await prisma.user.findUnique({ where: { email } });
      // OAuth-only accounts have no password and cannot use this form.
      if (!user?.password) return null;

      const valid = await bcrypt.compare(credentials.password, user.password);
      if (!valid) return null;
      reset(`signin-email:${email}`);

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
      };
    },
  })
);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers,
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      // OAuth users (and role changes) need the role read from the database.
      if (token.id && (!token.role || trigger === "update")) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { role: true },
        });
        token.role = (dbUser?.role as AppRole) ?? "MEMBER";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role ?? "MEMBER";
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};

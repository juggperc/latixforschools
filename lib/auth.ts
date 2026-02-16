import { AdminRole, UserRole } from "@prisma/client";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({
          where: { email: email.toLowerCase() },
        });

        if (user) {
          const isValid = await verifyPassword(password, user.passwordHash);
          if (!isValid) return null;

          return {
            id: user.id,
            email: user.email,
            role: user.role,
            schoolId: user.schoolId,
            accountType: "school",
          };
        }

        const adminUser = await prisma.adminUser.findUnique({
          where: { email: email.toLowerCase() },
        });

        if (!adminUser) return null;

        const isAdminValid = await verifyPassword(password, adminUser.passwordHash);
        if (!isAdminValid) return null;

        return {
          id: adminUser.id,
          email: adminUser.email,
          role: adminUser.role,
          schoolId: null,
          accountType: "internal",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const typedUser = user as {
          id: string;
          role?: UserRole | AdminRole;
          schoolId?: string | null;
          accountType?: "school" | "internal";
        };

        token.userId = typedUser.id;
        token.role = typedUser.role;
        token.schoolId = typedUser.schoolId || null;
        token.accountType = typedUser.accountType || "school";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId as string;
        session.user.role = token.role as UserRole | AdminRole;
        session.user.schoolId = (token.schoolId as string | null) || null;
        session.user.accountType = (token.accountType as "school" | "internal") || "school";
      }
      return session;
    },
  },
};

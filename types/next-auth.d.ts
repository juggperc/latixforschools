import { AdminRole, UserRole } from "@prisma/client";
import { DefaultSession } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: UserRole | AdminRole;
      schoolId: string | null;
      accountType: "school" | "internal";
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    role?: UserRole | AdminRole;
    schoolId?: string | null;
    accountType?: "school" | "internal";
  }
}

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/lib/auth";

export async function getCurrentSession() {
  return getServerSession(authOptions);
}

export async function requireSchoolSession() {
  const session = await getCurrentSession();

  if (!session?.user?.id || !session.user.schoolId) {
    redirect("/auth/login");
  }

  return session;
}

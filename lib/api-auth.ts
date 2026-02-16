import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";

export async function requireApiSchoolUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || !session.user.schoolId) {
    return null;
  }

  return {
    userId: session.user.id,
    schoolId: session.user.schoolId,
    role: session.user.role,
    accountType: session.user.accountType,
  };
}

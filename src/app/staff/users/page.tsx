import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { UsersClient } from "@/components/sections/UsersClient";

export default async function StaffUsersPage() {
  const session = await auth();
  if (!session || !canAccess("utilizadores", session.user.role as Role)) redirect("/staff");
  return <UsersClient currentUserId={session.user.id} />;
}

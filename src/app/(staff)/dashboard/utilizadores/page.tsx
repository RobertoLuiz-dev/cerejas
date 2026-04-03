import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { UtilizadoresClient } from "@/components/sections/UtilizadoresClient";

export default async function UtilizadoresPage() {
  const session = await auth();
  if (!session || !canAccess("utilizadores", session.user.role as Role)) redirect("/dashboard");
  return <UtilizadoresClient currentUserId={session.user.id} />;
}

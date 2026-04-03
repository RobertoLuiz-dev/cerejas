import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { CobrancasClient } from "@/components/sections/CobrancasClient";

export default async function CobrancasPage() {
  const session = await auth();
  if (!session || !canAccess("cobranças", session.user.role as Role)) redirect("/dashboard");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.FINANCEIRO;
  return <CobrancasClient canEdit={canEdit} />;
}

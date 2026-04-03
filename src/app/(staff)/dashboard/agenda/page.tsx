import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { AgendaClient } from "@/components/sections/AgendaClient";

export default async function AgendaPage() {
  const session = await auth();
  if (!session || !canAccess("agenda", session.user.role as Role)) redirect("/dashboard");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.OPERACAO;
  return <AgendaClient canEdit={canEdit} />;
}

import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { ClientesClient } from "@/components/sections/ClientesClient";

export default async function ClientesPage() {
  const session = await auth();
  if (!session || !canAccess("clientes", session.user.role as Role)) redirect("/dashboard");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.ATENDIMENTO;
  return <ClientesClient canEdit={canEdit} />;
}

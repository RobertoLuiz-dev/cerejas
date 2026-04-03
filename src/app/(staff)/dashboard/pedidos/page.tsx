import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { PedidosClient } from "@/components/sections/PedidosClient";

export default async function PedidosPage() {
  const session = await auth();
  if (!session || !canAccess("pedidos", session.user.role as Role)) redirect("/dashboard");
  const role = session.user.role as Role;
  const canCreate = role === Role.ADMIN || role === Role.ATENDIMENTO;
  const canUpdateStatus = role === Role.ADMIN || role === Role.OPERACAO;
  return <PedidosClient canCreate={canCreate} canUpdateStatus={canUpdateStatus} />;
}

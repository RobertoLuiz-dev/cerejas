import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { OrdersClient } from "@/components/sections/OrdersClient";

export default async function StaffOrdersPage() {
  const session = await auth();
  if (!session || !canAccess("pedidos", session.user.role as Role)) redirect("/staff");
  const role = session.user.role as Role;
  const canCreate = role === Role.ADMIN || role === Role.ATENDIMENTO;
  const canUpdateStatus = role === Role.ADMIN || role === Role.OPERACAO;
  return <OrdersClient canCreate={canCreate} canUpdateStatus={canUpdateStatus} />;
}

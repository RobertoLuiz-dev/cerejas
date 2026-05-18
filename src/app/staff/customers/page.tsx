import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { CustomersClient } from "@/components/sections/CustomersClient";

export default async function StaffCustomersPage() {
  const session = await auth();
  if (!session || !canAccess("clientes", session.user.role as Role)) redirect("/staff");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.ATENDIMENTO;
  return <CustomersClient canEdit={canEdit} />;
}

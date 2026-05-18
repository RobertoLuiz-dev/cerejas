import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { InvoicesClient } from "@/components/sections/InvoicesClient";

export default async function StaffInvoicesPage() {
  const session = await auth();
  if (!session || !canAccess("cobranças", session.user.role as Role)) redirect("/staff");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.FINANCEIRO;
  return <InvoicesClient canEdit={canEdit} />;
}

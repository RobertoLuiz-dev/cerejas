import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { FinanceClient } from "@/components/sections/FinanceClient";

export default async function StaffFinancePage() {
  const session = await auth();
  if (!session || !canAccess("financeiro", session.user.role as Role)) redirect("/staff");
  return <FinanceClient />;
}

import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { FinanceiroClient } from "@/components/sections/FinanceiroClient";

export default async function FinanceiroPage() {
  const session = await auth();
  if (!session || !canAccess("financeiro", session.user.role as Role)) redirect("/dashboard");
  return <FinanceiroClient />;
}

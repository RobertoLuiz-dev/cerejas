import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { ScheduleClient } from "@/components/sections/ScheduleClient";

export default async function StaffSchedulePage() {
  const session = await auth();
  if (!session || !canAccess("agenda", session.user.role as Role)) redirect("/staff");
  const canEdit = session.user.role === Role.ADMIN || session.user.role === Role.OPERACAO;
  return <ScheduleClient canEdit={canEdit} />;
}

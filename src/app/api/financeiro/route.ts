import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("financeiro", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const [invoiceAgg, vencidas, recentEntries] = await Promise.all([
    prisma.invoice.aggregate({
      where: { status: { not: "CANCELADA" } },
      _sum: { totalAmount: true, paidAmount: true },
    }),
    prisma.invoice.aggregate({
      where: { status: "VENCIDA" },
      _sum: { totalAmount: true, paidAmount: true },
    }),
    prisma.cashEntry.findMany({
      orderBy: { entryDate: "desc" },
      take: 20,
    }),
  ]);

  const faturamento = Number(invoiceAgg._sum.totalAmount ?? 0);
  const recebido = Number(invoiceAgg._sum.paidAmount ?? 0);
  const aReceber = faturamento - recebido;
  const inadimplencia = Number(vencidas._sum.totalAmount ?? 0) - Number(vencidas._sum.paidAmount ?? 0);

  return NextResponse.json({ faturamento, recebido, aReceber, inadimplencia, recentEntries });
}

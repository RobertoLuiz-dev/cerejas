import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  amount: z.number().positive(),
  method: z.string().min(1).max(50),
  reference: z.string().max(100).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  paidAt: z.string().datetime().optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("cobranças", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });

  const invoice = await prisma.invoice.findUnique({ where: { id }, select: { totalAmount: true, paidAmount: true } });
  if (!invoice) return NextResponse.json({ error: "Não encontrado" }, { status: 404 });

  const newPaid = Number(invoice.paidAmount) + parsed.data.amount;
  const newStatus = newPaid >= Number(invoice.totalAmount) ? "PAGA" : "PARCIALMENTE_PAGA";

  const [payment] = await prisma.$transaction([
    prisma.payment.create({
      data: {
        invoiceId: id,
        amount: parsed.data.amount,
        method: parsed.data.method,
        reference: parsed.data.reference ?? null,
        notes: parsed.data.notes ?? null,
        paidAt: parsed.data.paidAt ? new Date(parsed.data.paidAt) : new Date(),
      },
    }),
    prisma.invoice.update({
      where: { id },
      data: { paidAmount: newPaid, status: newStatus as never },
    }),
  ]);

  return NextResponse.json(payment, { status: 201 });
}

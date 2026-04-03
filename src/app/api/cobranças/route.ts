import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  customerId: z.string(),
  orderId: z.string().optional().nullable(),
  totalAmount: z.number().positive(),
  signalAmount: z.number().min(0).optional(),
  dueDate: z.string().datetime(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("cobranças", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? undefined;

  const invoices = await prisma.invoice.findMany({
    where: status ? { status: status as never } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true } },
      order: { select: { id: true, type: true } },
    },
  });
  return NextResponse.json(invoices);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("cobranças", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });

  const invoice = await prisma.invoice.create({
    data: {
      ...parsed.data,
      dueDate: new Date(parsed.data.dueDate),
      paidAmount: 0,
    },
  });
  return NextResponse.json(invoice, { status: 201 });
}

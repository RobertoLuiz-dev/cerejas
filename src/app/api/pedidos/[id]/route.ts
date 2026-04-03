import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { OrderStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  status: z.nativeEnum(OrderStatus).optional(),
  notes: z.string().max(2000).optional().nullable(),
  eventDate: z.string().datetime().optional().nullable(),
  deliveryAt: z.string().datetime().optional().nullable(),
  addressId: z.string().optional().nullable(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("pedidos", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const { id } = await params;
  const pedido = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, phone: true } },
      address: true,
      user: { select: { id: true, name: true } },
      items: { include: { product: { select: { id: true, name: true, unit: true } } } },
      schedules: { orderBy: { startAt: "asc" } },
      invoices: { select: { id: true, status: true, totalAmount: true, paidAmount: true, dueDate: true } },
    },
  });
  if (!pedido) return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
  return NextResponse.json(pedido);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("pedidos", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.eventDate) data.eventDate = new Date(parsed.data.eventDate);
  if (parsed.data.deliveryAt) data.deliveryAt = new Date(parsed.data.deliveryAt);

  const pedido = await prisma.order.update({ where: { id }, data });
  return NextResponse.json(pedido);
}

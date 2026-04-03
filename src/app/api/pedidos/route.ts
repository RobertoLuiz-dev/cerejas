import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { OrderStatus, OrderType, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  customerId: z.string(),
  type: z.nativeEnum(OrderType),
  addressId: z.string().optional().nullable(),
  eventDate: z.string().datetime().optional().nullable(),
  deliveryAt: z.string().datetime().optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("pedidos", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const url = new URL(req.url);
  const status = url.searchParams.get("status") as OrderStatus | null;
  const customerId = url.searchParams.get("customerId") ?? undefined;

  const pedidos = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(customerId ? { customerId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true } },
      user: { select: { id: true, name: true } },
      _count: { select: { items: true } },
    },
  });
  return NextResponse.json(pedidos);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("pedidos", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });

  const pedido = await prisma.order.create({
    data: {
      ...parsed.data,
      userId: session.user.id,
      status: OrderStatus.CONFIRMADO,
      totalAmount: 0,
      eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : null,
      deliveryAt: parsed.data.deliveryAt ? new Date(parsed.data.deliveryAt) : null,
    },
  });
  return NextResponse.json(pedido, { status: 201 });
}

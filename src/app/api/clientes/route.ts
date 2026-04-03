import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  nif: z.string().trim().max(20).optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("clientes", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const q = new URL(req.url).searchParams.get("q") ?? undefined;
  const clientes = await prisma.customer.findMany({
    where: q
      ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { nif: { contains: q } }] }
      : undefined,
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, phone: true, nif: true, active: true, createdAt: true, _count: { select: { orders: true } } },
  });
  return NextResponse.json(clientes);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("clientes", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });

  const cliente = await prisma.customer.create({ data: parsed.data });
  return NextResponse.json(cliente, { status: 201 });
}

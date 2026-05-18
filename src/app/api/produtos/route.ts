import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().trim().min(2, "Nome obrigatório"),
  description: z.string().max(2000).optional().nullable(),
  unitPrice: z.coerce.number().positive("Preço deve ser maior que zero"),
  unit: z.string().trim().min(1).max(20).optional(),
  active: z.boolean().optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  const role = session?.user?.role as Role | undefined;
  const includeInactive = new URL(req.url).searchParams.get("includeInactive") === "1";
  const canSeeInactive = !!role && canAccess("produtos", role);

  const produtos = await prisma.product.findMany({
    where: includeInactive && canSeeInactive ? undefined : { active: true },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  const payload = produtos.map((item) => ({
    ...item,
    unitPrice: Number(item.unitPrice),
  }));

  return NextResponse.json(payload);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("produtos", session.user.role as Role)) {
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });
  }

  const produto = await prisma.product.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      unitPrice: parsed.data.unitPrice,
      unit: parsed.data.unit ?? "un",
      active: parsed.data.active ?? true,
    },
  });

  return NextResponse.json({ ...produto, unitPrice: Number(produto.unitPrice) }, { status: 201 });
}

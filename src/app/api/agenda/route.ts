import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role, ScheduleType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  type: z.nativeEnum(ScheduleType),
  orderId: z.string().optional().nullable(),
  title: z.string().trim().min(2).max(200),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("agenda", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const url = new URL(req.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const schedules = await prisma.schedule.findMany({
    where: {
      startAt: {
        gte: from ? new Date(from) : undefined,
        lte: to ? new Date(to) : undefined,
      },
    },
    orderBy: { startAt: "asc" },
    include: { order: { select: { id: true, customer: { select: { name: true } } } } },
  });
  return NextResponse.json(schedules);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  if (!canAccess("agenda", session.user.role as Role))
    return NextResponse.json({ error: "Sem permissão" }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });

  const schedule = await prisma.schedule.create({
    data: { ...parsed.data, startAt: new Date(parsed.data.startAt), endAt: new Date(parsed.data.endAt) },
  });
  return NextResponse.json(schedule, { status: 201 });
}

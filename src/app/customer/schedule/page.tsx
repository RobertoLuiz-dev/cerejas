import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const TYPE_LABELS = {
  PRODUCAO: "Produção",
  ENTREGA: "Entrega",
  EVENTO: "Evento",
};

export default async function CustomerSchedulePage() {
  const session = await auth();
  const userData = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          customer: {
            select: {
              orders: {
                where: { status: { notIn: ["CANCELADO", "ENTREGUE"] } },
                select: {
                  id: true,
                  schedules: {
                    orderBy: { startAt: "asc" },
                    where: { startAt: { gte: new Date() } },
                  },
                },
              },
            },
          },
        },
      })
    : null;

  const schedules = userData?.customer?.orders.flatMap((o) => o.schedules) ?? [];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Agenda</h1>

      {schedules.length === 0 && (
        <p className="text-gray-400 text-sm">Não existem datas agendadas para os teus pedidos.</p>
      )}

      <div className="space-y-3 max-w-lg">
        {schedules.map((s) => (
          <div key={s.id} className="border rounded-xl p-4 bg-white flex gap-4 items-start">
            <div className="text-rose-500 text-2xl">📅</div>
            <div>
              <p className="text-sm font-medium text-gray-700">{s.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {TYPE_LABELS[s.type]} · {new Date(s.startAt).toLocaleDateString("pt-PT")}{" "}
                {new Date(s.startAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
                {" → "}
                {new Date(s.endAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
              </p>
              {s.notes && <p className="text-xs text-gray-400 mt-1">{s.notes}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

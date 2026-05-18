import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

const STATUS_LABELS: Record<OrderStatus, string> = {
  RASCUNHO: "Rascunho",
  CONFIRMADO: "Confirmado",
  EM_PRODUCAO: "Em produção",
  PRONTO: "Pronto",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  RASCUNHO: "bg-gray-100 text-gray-600",
  CONFIRMADO: "bg-blue-100 text-blue-700",
  EM_PRODUCAO: "bg-yellow-100 text-yellow-700",
  PRONTO: "bg-green-100 text-green-700",
  ENTREGUE: "bg-rose-100 text-rose-700",
  CANCELADO: "bg-red-100 text-red-600",
};

export default async function CustomerOrdersPage() {
  const session = await auth();
  const userData = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          customer: {
            select: {
              orders: {
                orderBy: { createdAt: "desc" },
                include: { items: { include: { product: { select: { name: true } } } } },
              },
            },
          },
        },
      })
    : null;

  const orders = userData?.customer?.orders ?? [];
  const active = orders.filter((o) => o.status !== "ENTREGUE" && o.status !== "CANCELADO");
  const historical = orders.filter((o) => o.status === "ENTREGUE" || o.status === "CANCELADO");

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Os meus pedidos</h1>

      {orders.length === 0 && (
        <p className="text-gray-400 text-sm">Ainda não tens pedidos associados.</p>
      )}

      {active.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Em curso</h2>
          <div className="space-y-3">
            {active.map((order) => (
              <div key={order.id} className="border rounded-xl p-4 bg-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    #{order.id.slice(-6).toUpperCase()} · {order.type === "ENTREGA" ? "Entrega" : "Evento"}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>
                {order.eventDate && (
                  <p className="text-xs text-gray-500">Data: {new Date(order.eventDate).toLocaleDateString("pt-PT")}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Total: <span className="font-medium">€{Number(order.totalAmount).toFixed(2)}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {historical.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Histórico</h2>
          <div className="space-y-3">
            {historical.map((order) => (
              <div key={order.id} className="border rounded-xl p-4 bg-white opacity-75">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    #{order.id.slice(-6).toUpperCase()} · {order.type === "ENTREGA" ? "Entrega" : "Evento"}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  Total: <span className="font-medium">€{Number(order.totalAmount).toFixed(2)}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

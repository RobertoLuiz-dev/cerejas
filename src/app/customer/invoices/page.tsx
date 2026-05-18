import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InvoiceStatus } from "@prisma/client";

const STATUS_LABELS: Record<InvoiceStatus, string> = {
  ABERTA: "Em aberto",
  PARCIALMENTE_PAGA: "Paga parcialmente",
  PAGA: "Paga",
  VENCIDA: "Vencida",
  CANCELADA: "Cancelada",
};

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  ABERTA: "bg-yellow-100 text-yellow-700",
  PARCIALMENTE_PAGA: "bg-blue-100 text-blue-700",
  PAGA: "bg-green-100 text-green-700",
  VENCIDA: "bg-red-100 text-red-700",
  CANCELADA: "bg-gray-100 text-gray-500",
};

export default async function CustomerInvoicesPage() {
  const session = await auth();
  const userData = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          customer: {
            select: {
              invoices: {
                orderBy: { createdAt: "desc" },
                where: { status: { not: "CANCELADA" } },
                include: {
                  order: { select: { id: true, type: true, eventDate: true } },
                  payments: { select: { amount: true, paidAt: true, method: true } },
                },
              },
            },
          },
        },
      })
    : null;

  const invoices = userData?.customer?.invoices ?? [];
  const current = invoices.find((i) => i.status !== "PAGA") ?? invoices[0];

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Fatura</h1>

      {!current && (
        <p className="text-gray-400 text-sm">Não existe nenhuma fatura disponível.</p>
      )}

      {current && (
        <div className="max-w-lg border rounded-xl p-6 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Fatura #{current.id.slice(-8).toUpperCase()}</span>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[current.status]}`}>
              {STATUS_LABELS[current.status]}
            </span>
          </div>

          {current.order && (
            <p className="text-xs text-gray-500">
              Pedido #{current.order.id.slice(-6).toUpperCase()} ·{" "}
              {current.order.type === "ENTREGA" ? "Entrega" : "Evento"}
              {current.order.eventDate
                ? ` · ${new Date(current.order.eventDate).toLocaleDateString("pt-PT")}`
                : ""}
            </p>
          )}

          <div className="border-t pt-4 space-y-1 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total</span>
              <span className="font-medium">€{Number(current.totalAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Pago</span>
              <span className="font-medium text-green-600">€{Number(current.paidAmount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700 font-semibold">
              <span>Restante</span>
              <span>€{(Number(current.totalAmount) - Number(current.paidAmount)).toFixed(2)}</span>
            </div>
          </div>

          <p className="text-xs text-gray-400">
            Vencimento: {new Date(current.dueDate).toLocaleDateString("pt-PT")}
          </p>
        </div>
      )}
    </div>
  );
}

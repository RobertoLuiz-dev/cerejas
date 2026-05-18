import { auth } from "@/lib/auth";
import { canAccess, isStaff } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";

export default async function StaffPage() {
  const session = await auth();

  if (!session) {
    redirect("/?auth=1&callbackUrl=/staff");
  }

  if (!isStaff(session.user.role as Role)) {
    redirect("/customer");
  }

  const role = session.user.role as Role;
  const showFinanceiro = canAccess("financeiro", role) || canAccess("cobranças", role);

  let kpis = { faturamento: 0, recebido: 0, aReceber: 0, inadimplencia: 0 };
  let totalPedidos = 0;
  let totalClientes = 0;

  if (showFinanceiro) {
    const [inv, venc] = await Promise.all([
      prisma.invoice.aggregate({ where: { status: { not: "CANCELADA" } }, _sum: { totalAmount: true, paidAmount: true } }),
      prisma.invoice.aggregate({ where: { status: "VENCIDA" }, _sum: { totalAmount: true, paidAmount: true } }),
    ]);
    kpis = {
      faturamento: Number(inv._sum.totalAmount ?? 0),
      recebido: Number(inv._sum.paidAmount ?? 0),
      aReceber: Number(inv._sum.totalAmount ?? 0) - Number(inv._sum.paidAmount ?? 0),
      inadimplencia: Number(venc._sum.totalAmount ?? 0) - Number(venc._sum.paidAmount ?? 0),
    };
  }

  if (canAccess("pedidos", role)) {
    totalPedidos = await prisma.order.count({ where: { status: { notIn: ["ENTREGUE", "CANCELADO"] } } });
  }
  if (canAccess("clientes", role)) {
    totalClientes = await prisma.customer.count({ where: { active: true } });
  }

  const fmt = (v: number) => `€${v.toLocaleString("pt-PT", { minimumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Bem-vindo/a, <strong>{session?.user?.name || session?.user?.email}</strong>!
        </p>
        <p className="text-xs text-gray-400 mt-0.5">Perfil: {role}</p>
      </div>

      {showFinanceiro && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">Faturamento</div>
            <div className="text-xl font-bold text-gray-800">{fmt(kpis.faturamento)}</div>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">Recebido</div>
            <div className="text-xl font-bold text-green-600">{fmt(kpis.recebido)}</div>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">A Receber</div>
            <div className="text-xl font-bold text-blue-600">{fmt(kpis.aReceber)}</div>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">Inadimplência</div>
            <div className="text-xl font-bold text-red-600">{fmt(kpis.inadimplencia)}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 max-w-sm">
        {canAccess("pedidos", role) && (
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">Pedidos activos</div>
            <div className="text-2xl font-bold text-gray-800">{totalPedidos}</div>
          </div>
        )}
        {canAccess("clientes", role) && (
          <div className="bg-white rounded-xl border p-4">
            <div className="text-xs text-gray-400 mb-1">Clientes activos</div>
            <div className="text-2xl font-bold text-gray-800">{totalClientes}</div>
          </div>
        )}
      </div>
    </div>
  );
}

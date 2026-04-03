import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ClienteInicioPage() {
  const session = await auth();
  const customer = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { customer: { select: { name: true } } },
      })
    : null;

  const customerName = customer?.customer?.name ?? session?.user?.name;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-1">Bem-vindo/a, {customerName}!</h1>
      <p className="text-sm text-gray-500 mb-8">Aqui podes consultar os teus pedidos, faturas e agenda.</p>
      <div className="grid grid-cols-2 gap-4 max-w-xl">
        <Link href="/portal/pedidos" className="block border rounded-xl p-5 hover:border-rose-300 hover:bg-rose-50 transition">
          <div className="text-rose-600 text-xl mb-1">📦</div>
          <div className="font-medium text-gray-700">Os meus pedidos</div>
          <div className="text-xs text-gray-400 mt-1">Pedido corrente e histórico</div>
        </Link>
        <Link href="/portal/fatura" className="block border rounded-xl p-5 hover:border-rose-300 hover:bg-rose-50 transition">
          <div className="text-rose-600 text-xl mb-1">🧾</div>
          <div className="font-medium text-gray-700">Fatura</div>
          <div className="text-xs text-gray-400 mt-1">Fatura do pedido corrente</div>
        </Link>
        <Link href="/portal/agenda" className="block border rounded-xl p-5 hover:border-rose-300 hover:bg-rose-50 transition">
          <div className="text-rose-600 text-xl mb-1">📅</div>
          <div className="font-medium text-gray-700">Agenda</div>
          <div className="text-xs text-gray-400 mt-1">Datas do teu pedido</div>
        </Link>
        <Link href="/portal/perfil" className="block border rounded-xl p-5 hover:border-rose-300 hover:bg-rose-50 transition">
          <div className="text-rose-600 text-xl mb-1">👤</div>
          <div className="font-medium text-gray-700">Perfil</div>
          <div className="text-xs text-gray-400 mt-1">Os teus dados</div>
        </Link>
      </div>
    </div>
  );
}

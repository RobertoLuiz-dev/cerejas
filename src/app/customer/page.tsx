import { auth } from "@/lib/auth";
import { ShopClient } from "@/components/shop/ShopClient";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function CustomerPage() {
  const session = await auth();
  const customer = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { customer: { select: { name: true } } },
      })
    : null;

  const customerName = customer?.customer?.name ?? session?.user?.name;

  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 mb-1">Bem-vindo/a, {customerName}!</h1>
        <p className="text-sm text-gray-500">A tua loja está pronta no portal. Adiciona produtos e finaliza no checkout.</p>
      </div>

      <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/customer/orders" className="rounded-lg border border-transparent px-3 py-2 text-gray-700 transition hover:border-rose-200 hover:bg-rose-50">
          📦 Os meus pedidos
        </Link>
        <Link href="/customer/invoices" className="rounded-lg border border-transparent px-3 py-2 text-gray-700 transition hover:border-rose-200 hover:bg-rose-50">
          🧾 Fatura
        </Link>
        <Link href="/customer/schedule" className="rounded-lg border border-transparent px-3 py-2 text-gray-700 transition hover:border-rose-200 hover:bg-rose-50">
          📅 Agenda
        </Link>
        <Link href="/customer/profile" className="rounded-lg border border-transparent px-3 py-2 text-gray-700 transition hover:border-rose-200 hover:bg-rose-50">
          👤 Perfil
        </Link>
      </div>

      <ShopClient
        products={products.map((item) => ({
          ...item,
          unitPrice: Number(item.unitPrice),
        }))}
      />
    </div>
  );
}

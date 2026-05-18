import { auth } from "@/lib/auth";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { CustomerHeaderCart } from "@/components/layout/CustomerHeaderCart";
import { Role } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";

const MENU_ITEMS = [
  { href: "/customer", label: "Loja" },
  { href: "/customer/orders", label: "Os meus pedidos" },
  { href: "/customer/invoices", label: "Faturas" },
  { href: "/customer/schedule", label: "Agenda" },
  { href: "/customer/profile", label: "Perfil" },
];

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/?auth=1&callbackUrl=/customer");
  if (session.user.role !== Role.CLIENTE) redirect("/staff");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 p-4 flex flex-col gap-1">
        <div className="text-rose-600 font-bold text-lg mb-6">🍒 Cerejas</div>
        <div className="text-xs text-gray-400 px-3 mb-4">Área de Cliente</div>
        <nav className="space-y-1 text-sm">
          {MENU_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block px-3 py-2 rounded-lg hover:bg-rose-50 text-gray-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          <div className="text-xs text-gray-400 px-3 truncate">
            {session.user?.name || session.user?.email}
          </div>
          <LogoutButton />
        </div>
      </aside>
      <div className="flex min-h-screen flex-1 flex-col p-6">
        <CustomerHeaderCart />
        <main className="flex-1">{children}</main>
        <footer className="mt-8 border-t border-gray-200 pt-4 text-xs text-gray-500">
          Cerejas Doceria · Área de Cliente
        </footer>
      </div>
    </div>
  );
}

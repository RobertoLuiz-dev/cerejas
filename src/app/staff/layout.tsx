import { auth } from "@/lib/auth";
import { canAccess } from "@/lib/permissions";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { Role } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";

const MENU_ITEMS = [
  { key: "dashboard", href: "/staff", label: "Dashboard" },
  { key: "clientes", href: "/staff/customers", label: "Clientes" },
  { key: "pedidos", href: "/staff/orders", label: "Pedidos" },
  { key: "agenda", href: "/staff/schedule", label: "Agenda" },
  { key: "cobranças", href: "/staff/invoices", label: "Cobranças" },
  { key: "financeiro", href: "/staff/finance", label: "Financeiro" },
  { key: "utilizadores", href: "/staff/users", label: "Utilizadores" },
] as const;

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/?auth=1&callbackUrl=/staff");
  const role = session.user.role as Role;
  const allowedItems = MENU_ITEMS.filter((item) => canAccess(item.key, role));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 p-4 flex flex-col gap-1">
        <div className="text-rose-600 font-bold text-lg mb-6">🍒 Cerejas</div>
        <nav className="space-y-1 text-sm">
          {allowedItems.map((item) => (
            <Link
              key={item.key}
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
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}

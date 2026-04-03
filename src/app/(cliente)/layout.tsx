import { auth } from "@/lib/auth";
import { LogoutButton } from "@/components/layout/LogoutButton";
import { Role } from "@prisma/client";
import Link from "next/link";
import { redirect } from "next/navigation";

const MENU_ITEMS = [
  { href: "/portal", label: "Início" },
  { href: "/portal/pedidos", label: "Os meus pedidos" },
  { href: "/portal/fatura", label: "Fatura" },
  { href: "/portal/agenda", label: "Agenda" },
  { href: "/portal/perfil", label: "Perfil" },
];

export default async function ClienteLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/?auth=1&callbackUrl=/portal");
  if (session.user.role !== Role.CLIENTE) redirect("/dashboard");

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 p-4 flex flex-col gap-1">
        <div className="text-rose-600 font-bold text-lg mb-6">🍒 Cerejas</div>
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
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}

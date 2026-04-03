"use client";
import { useState, useEffect } from "react";
import { Role } from "@prisma/client";

type User = {
  id: string; name: string | null; email: string; role: Role;
  active: boolean; createdAt: string;
  customerId: string | null; customer: { name: string } | null;
};

type Customer = { id: string; name: string };

const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Admin", FINANCEIRO: "Financeiro", OPERACAO: "Operação", ATENDIMENTO: "Atendimento", CLIENTE: "Cliente",
};
const ROLE_COLORS: Record<Role, string> = {
  ADMIN: "bg-rose-100 text-rose-700", FINANCEIRO: "bg-purple-100 text-purple-700",
  OPERACAO: "bg-yellow-100 text-yellow-700", ATENDIMENTO: "bg-blue-100 text-blue-700",
  CLIENTE: "bg-gray-100 text-gray-600",
};

export function UtilizadoresClient({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  function load() { setRefreshKey((value) => value + 1); }

  useEffect(() => {
    Promise.all([
      fetch("/api/utilizadores").then((response) => response.json()),
      fetch("/api/clientes").then((response) => response.json()),
    ]).then(([loadedUsers, loadedCustomers]) => {
      setUsers(loadedUsers);
      setCustomers(loadedCustomers);
    });
  }, [refreshKey]);

  async function update(id: string, data: Partial<{ role: Role; active: boolean; customerId: string | null }>) {
    setSaving(id);
    await fetch(`/api/utilizadores/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    setSaving(null); load();
  }

  const grouped = Object.entries(ROLE_LABELS).map(([role, label]) => ({
    role: role as Role, label, users: users.filter(u => u.role === role),
  }));

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Utilizadores</h1>

      <div className="space-y-8">
        {grouped.map(({ role, label, users: group }) => (
          group.length === 0 ? null : (
            <section key={role}>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-xs ${ROLE_COLORS[role]}`}>{label}</span>
                <span>{group.length} utilizador{group.length > 1 ? "es" : ""}</span>
              </h2>
              <div className="border rounded-xl overflow-hidden bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="text-left px-4 py-3">Nome</th>
                      <th className="text-left px-4 py-3">Email</th>
                      <th className="text-left px-4 py-3">Role</th>
                      <th className="text-left px-4 py-3">Cliente associado</th>
                      <th className="text-left px-4 py-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {group.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-800">
                          {u.name ?? "—"}
                          {u.id === currentUserId && <span className="ml-2 text-xs text-gray-400">(tu)</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            disabled={u.id === currentUserId || saving === u.id}
                            onChange={e => update(u.id, { role: e.target.value as Role })}
                            className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-rose-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          {u.role === "CLIENTE" ? (
                            <select
                              value={u.customerId ?? ""}
                              disabled={saving === u.id}
                              onChange={e => update(u.id, { customerId: e.target.value || null })}
                              className="border rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-rose-300 disabled:opacity-50"
                            >
                              <option value="">Nenhum</option>
                              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            disabled={u.id === currentUserId || saving === u.id}
                            onClick={() => update(u.id, { active: !u.active })}
                            className={`text-xs px-2 py-1 rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed ${u.active ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                          >
                            {u.active ? "Activo" : "Inactivo"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        ))}
      </div>
    </div>
  );
}

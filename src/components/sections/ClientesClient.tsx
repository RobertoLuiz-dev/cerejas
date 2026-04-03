"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Cliente = {
  id: string; name: string; email: string | null; phone: string | null;
  nif: string | null; active: boolean; createdAt: string;
  _count: { orders: number };
};

const EMPTY = { name: "", email: "", phone: "", nif: "", notes: "" };

export function ClientesClient({ canEdit }: { canEdit: boolean }) {
  const router = useRouter();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  function load() { setRefreshKey(k => k + 1); }

  useEffect(() => {
    fetch(`/api/clientes${q ? `?q=${encodeURIComponent(q)}` : ""}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setClientes(d); });
  }, [q, refreshKey]);

  function openCreate() {
    setForm(EMPTY); setSelected(null); setError(""); setModal("create");
  }
  function openEdit(c: Cliente) {
    setForm({ name: c.name, email: c.email ?? "", phone: c.phone ?? "", nif: c.nif ?? "", notes: "" });
    setSelected(c); setError(""); setModal("edit");
  }

  async function save() {
    setSaving(true); setError("");
    const url = modal === "edit" ? `/api/clientes/${selected!.id}` : "/api/clientes";
    const res = await fetch(url, { method: modal === "edit" ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    if (!res.ok) { setError((await res.json()).error ?? "Erro"); return; }
    setModal(null); load(); router.refresh();
  }

  async function toggleActive(c: Cliente) {
    await fetch(`/api/clientes/${c.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !c.active }) });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Clientes</h1>
        {canEdit && (
          <button onClick={openCreate} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700">
            + Novo cliente
          </button>
        )}
      </div>

      <input
        value={q} onChange={e => { setQ(e.target.value); }}
        placeholder="Pesquisar por nome, email ou NIF…"
        className="mb-4 w-full max-w-md border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
      />

      <div className="border rounded-xl overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Nome</th>
              <th className="text-left px-4 py-3">Email</th>
              <th className="text-left px-4 py-3">Telefone</th>
              <th className="text-left px-4 py-3">NIF</th>
              <th className="text-left px-4 py-3">Pedidos</th>
              <th className="text-left px-4 py-3">Estado</th>
              {canEdit && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {clientes.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Nenhum cliente encontrado</td></tr>
            )}
            {clientes.map(c => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{c.name}</td>
                <td className="px-4 py-3 text-gray-500">{c.email ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{c.phone ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{c.nif ?? "—"}</td>
                <td className="px-4 py-3 text-gray-500">{c._count.orders}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${c.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                    {c.active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                {canEdit && (
                  <td className="px-4 py-3 flex gap-2 justify-end">
                    <button onClick={() => openEdit(c)} className="text-xs text-rose-600 hover:underline">Editar</button>
                    <button onClick={() => toggleActive(c)} className="text-xs text-gray-400 hover:underline">
                      {c.active ? "Desactivar" : "Activar"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">{modal === "create" ? "Novo cliente" : "Editar cliente"}</h2>
            {(["name", "email", "phone", "nif"] as const).map(field => (
              <div key={field}>
                <label className="block text-xs text-gray-500 mb-1 capitalize">{field === "nif" ? "NIF" : field.charAt(0).toUpperCase() + field.slice(1)}{field === "name" ? " *" : ""}</label>
                <input
                  value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
              </div>
            ))}
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setModal(null)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={save} disabled={saving} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A guardar…" : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

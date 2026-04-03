"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { OrderStatus, OrderType } from "@prisma/client";

type Order = {
  id: string; type: OrderType; status: OrderStatus;
  totalAmount: string | number; createdAt: string;
  eventDate?: string | null; deliveryAt?: string | null; notes?: string | null;
  customer: { id: string; name: string };
  user: { id: string; name: string | null };
  _count: { items: number };
};

type Customer = { id: string; name: string };

const STATUS_LABELS: Record<OrderStatus, string> = {
  RASCUNHO: "Rascunho", CONFIRMADO: "Confirmado", EM_PRODUCAO: "Em produção",
  PRONTO: "Pronto", ENTREGUE: "Entregue", CANCELADO: "Cancelado",
};
const STATUS_COLORS: Record<OrderStatus, string> = {
  RASCUNHO: "bg-gray-100 text-gray-600", CONFIRMADO: "bg-blue-100 text-blue-700",
  EM_PRODUCAO: "bg-yellow-100 text-yellow-700", PRONTO: "bg-green-100 text-green-700",
  ENTREGUE: "bg-rose-100 text-rose-700", CANCELADO: "bg-red-100 text-red-600",
};
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  CONFIRMADO: "EM_PRODUCAO", EM_PRODUCAO: "PRONTO", PRONTO: "ENTREGUE",
};

const EMPTY_FORM = { customerId: "", type: "ENTREGA" as OrderType, eventDate: "", deliveryAt: "", notes: "" };

export function PedidosClient({ canCreate, canUpdateStatus }: { canCreate: boolean; canUpdateStatus: boolean }) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  function load() { setRefreshKey(k => k + 1); }

  useEffect(() => {
    fetch(`/api/pedidos${filterStatus ? `?status=${filterStatus}` : ""}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setOrders(d); });
  }, [filterStatus, refreshKey]);
  useEffect(() => {
    if (!canCreate) return;
    fetch("/api/clientes").then(r => r.json()).then(setCustomers);
  }, [canCreate]);

  async function updateStatus(order: Order, status: OrderStatus) {
    await fetch(`/api/pedidos/${order.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    load();
  }

  async function save() {
    setSaving(true); setError("");
    const res = await fetch("/api/pedidos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    if (!res.ok) { setError((await res.json()).error ?? "Erro"); return; }
    setModal(false); setForm(EMPTY_FORM); load(); router.refresh();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Pedidos</h1>
        {canCreate && (
          <button onClick={() => { setError(""); setModal(true); }} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700">
            + Novo pedido
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {["", ...Object.keys(STATUS_LABELS)].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border ${filterStatus === s ? "bg-rose-600 text-white border-rose-600" : "text-gray-600 hover:border-rose-300"}`}>
            {s ? STATUS_LABELS[s as OrderStatus] : "Todos"}
          </button>
        ))}
      </div>

      <div className="border rounded-xl overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Ref.</th>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Tipo</th>
              <th className="text-left px-4 py-3">Data evento</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Estado</th>
              {canUpdateStatus && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Nenhum pedido encontrado</td></tr>
            )}
            {orders.map(o => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">#{o.id.slice(-6).toUpperCase()}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{o.customer.name}</td>
                <td className="px-4 py-3 text-gray-500">{o.type === "ENTREGA" ? "Entrega" : "Evento"}</td>
                <td className="px-4 py-3 text-gray-500">
                  {o.eventDate ? new Date(o.eventDate).toLocaleDateString("pt-PT") : o.deliveryAt ? new Date(o.deliveryAt).toLocaleDateString("pt-PT") : "—"}
                </td>
                <td className="px-4 py-3 text-gray-700">€{Number(o.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[o.status]}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                </td>
                {canUpdateStatus && NEXT_STATUS[o.status] && (
                  <td className="px-4 py-3">
                    <button onClick={() => updateStatus(o, NEXT_STATUS[o.status]!)}
                      className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg text-gray-600">
                      → {STATUS_LABELS[NEXT_STATUS[o.status]!]}
                    </button>
                  </td>
                )}
                {canUpdateStatus && !NEXT_STATUS[o.status] && <td />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Novo pedido</h2>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Cliente *</label>
              <select value={form.customerId} onChange={e => setForm(f => ({ ...f, customerId: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                <option value="">Seleccionar…</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tipo *</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as OrderType }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                <option value="ENTREGA">Entrega</option>
                <option value="EVENTO">Evento</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Data do evento / entrega</label>
              <input type="datetime-local" value={form.eventDate}
                onChange={e => setForm(f => ({ ...f, eventDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Notas</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setModal(false)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={save} disabled={saving || !form.customerId}
                className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A criar…" : "Criar pedido"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

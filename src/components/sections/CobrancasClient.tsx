"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { InvoiceStatus } from "@prisma/client";

type Invoice = {
  id: string; status: InvoiceStatus; totalAmount: string | number;
  paidAmount: string | number; dueDate: string; notes: string | null;
  customer: { id: string; name: string };
  order: { id: string; type: string } | null;
};

type Customer = { id: string; name: string };

const STATUS_LABELS: Record<InvoiceStatus, string> = {
  ABERTA: "Aberta", PARCIALMENTE_PAGA: "Parcial", PAGA: "Paga", VENCIDA: "Vencida", CANCELADA: "Cancelada",
};
const STATUS_COLORS: Record<InvoiceStatus, string> = {
  ABERTA: "bg-yellow-100 text-yellow-700", PARCIALMENTE_PAGA: "bg-blue-100 text-blue-700",
  PAGA: "bg-green-100 text-green-700", VENCIDA: "bg-red-100 text-red-700", CANCELADA: "bg-gray-100 text-gray-500",
};

const EMPTY_INV = { customerId: "", totalAmount: "", signalAmount: "", dueDate: "", notes: "" };
const EMPTY_PAG = { amount: "", method: "Transferência", reference: "", notes: "" };

export function CobrancasClient({ canEdit }: { canEdit: boolean }) {
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [modalInv, setModalInv] = useState(false);
  const [modalPag, setModalPag] = useState<Invoice | null>(null);
  const [formInv, setFormInv] = useState(EMPTY_INV);
  const [formPag, setFormPag] = useState(EMPTY_PAG);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  function load() { setRefreshKey((value) => value + 1); }

  useEffect(() => {
    const url = `/api/cobranças${filterStatus ? `?status=${filterStatus}` : ""}`;
    fetch(url)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data) setInvoices(data);
      });
  }, [filterStatus, refreshKey]);
  useEffect(() => {
    if (!canEdit) return;
    fetch("/api/clientes").then(r => r.json()).then(setCustomers);
  }, [canEdit]);

  async function saveInvoice() {
    setSaving(true); setError("");
    const payload = {
      customerId: formInv.customerId,
      totalAmount: parseFloat(formInv.totalAmount),
      signalAmount: formInv.signalAmount ? parseFloat(formInv.signalAmount) : 0,
      dueDate: new Date(formInv.dueDate).toISOString(),
      notes: formInv.notes || null,
    };
    const res = await fetch("/api/cobranças", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    if (!res.ok) { setError((await res.json()).error ?? "Erro"); return; }
    setModalInv(false); setFormInv(EMPTY_INV); load(); router.refresh();
  }

  async function savePayment() {
    if (!modalPag) return;
    setSaving(true); setError("");
    const payload = {
      amount: parseFloat(formPag.amount),
      method: formPag.method,
      reference: formPag.reference || null,
      notes: formPag.notes || null,
    };
    const res = await fetch(`/api/cobranças/${modalPag.id}/pagamento`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    if (!res.ok) { setError((await res.json()).error ?? "Erro"); return; }
    setModalPag(null); setFormPag(EMPTY_PAG); load();
  }

  const em_atraso = invoices.filter(i => i.status === "VENCIDA");
  const pendentes = invoices.filter(i => i.status === "ABERTA" || i.status === "PARCIALMENTE_PAGA");
  const pagas = invoices.filter(i => i.status === "PAGA" || i.status === "CANCELADA");
  const shown = filterStatus ? invoices : [...em_atraso, ...pendentes, ...pagas];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Cobranças</h1>
        {canEdit && (
          <button onClick={() => { setError(""); setModalInv(true); }} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700">
            + Nova fatura
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {["", ...Object.keys(STATUS_LABELS)].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-full border ${filterStatus === s ? "bg-rose-600 text-white border-rose-600" : "text-gray-600 hover:border-rose-300"}`}>
            {s ? STATUS_LABELS[s as InvoiceStatus] : "Todas"}
          </button>
        ))}
      </div>

      <div className="border rounded-xl overflow-hidden bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="text-left px-4 py-3">Cliente</th>
              <th className="text-left px-4 py-3">Total</th>
              <th className="text-left px-4 py-3">Pago</th>
              <th className="text-left px-4 py-3">Restante</th>
              <th className="text-left px-4 py-3">Vencimento</th>
              <th className="text-left px-4 py-3">Estado</th>
              {canEdit && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shown.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">Nenhuma fatura encontrada</td></tr>
            )}
            {shown.map(inv => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{inv.customer.name}</td>
                <td className="px-4 py-3 text-gray-700">€{Number(inv.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3 text-green-600">€{Number(inv.paidAmount).toFixed(2)}</td>
                <td className="px-4 py-3 font-medium text-gray-800">€{(Number(inv.totalAmount) - Number(inv.paidAmount)).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(inv.dueDate).toLocaleDateString("pt-PT")}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[inv.status]}`}>
                    {STATUS_LABELS[inv.status]}
                  </span>
                </td>
                {canEdit && inv.status !== "PAGA" && inv.status !== "CANCELADA" && (
                  <td className="px-4 py-3">
                    <button onClick={() => { setFormPag(EMPTY_PAG); setError(""); setModalPag(inv); }}
                      className="text-xs text-rose-600 hover:underline">Registar pagamento</button>
                  </td>
                )}
                {canEdit && (inv.status === "PAGA" || inv.status === "CANCELADA") && <td />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal nova fatura */}
      {modalInv && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Nova fatura</h2>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Cliente *</label>
              <select value={formInv.customerId} onChange={e => setFormInv(f => ({ ...f, customerId: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                <option value="">Seleccionar…</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Total (€) *</label>
                <input type="number" step="0.01" value={formInv.totalAmount} onChange={e => setFormInv(f => ({ ...f, totalAmount: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Vencimento *</label>
                <input type="date" value={formInv.dueDate} onChange={e => setFormInv(f => ({ ...f, dueDate: e.target.value ? new Date(e.target.value).toISOString() : "" }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
              </div>
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setModalInv(false)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={saveInvoice} disabled={saving || !formInv.customerId || !formInv.totalAmount || !formInv.dueDate}
                className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A guardar…" : "Criar fatura"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal registar pagamento */}
      {modalPag && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm space-y-4">
            <h2 className="text-lg font-semibold">Registar pagamento</h2>
            <p className="text-xs text-gray-500">{modalPag.customer.name} · Restante: €{(Number(modalPag.totalAmount) - Number(modalPag.paidAmount)).toFixed(2)}</p>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Valor (€) *</label>
              <input type="number" step="0.01" value={formPag.amount} onChange={e => setFormPag(f => ({ ...f, amount: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Método *</label>
              <select value={formPag.method} onChange={e => setFormPag(f => ({ ...f, method: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                {["Transferência", "Multibanco", "MB Way", "Numerário", "Outro"].map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Referência</label>
              <input value={formPag.reference} onChange={e => setFormPag(f => ({ ...f, reference: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setModalPag(null)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={savePayment} disabled={saving || !formPag.amount}
                className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A registar…" : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

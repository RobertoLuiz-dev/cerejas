"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { InvoiceStatus } from "@prisma/client";
import * as yup from "yup";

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

type InvoiceFieldErrors = Partial<Record<"customerId" | "totalAmount" | "signalAmount" | "dueDate" | "notes", string>>;
type PaymentFieldErrors = Partial<Record<"amount" | "method" | "reference" | "notes", string>>;

const invoiceSchema = yup.object({
  customerId: yup.string().required("Selecione um cliente."),
  totalAmount: yup
    .string()
    .required("O valor total é obrigatório.")
    .test("total-positive", "O total deve ser maior que zero.", (value) => {
      const amount = Number.parseFloat(value ?? "");
      return Number.isFinite(amount) && amount > 0;
    }),
  signalAmount: yup
    .string()
    .optional()
    .test("signal-valid", "O sinal não pode ser negativo.", (value) => {
      if (!value) return true;
      const amount = Number.parseFloat(value);
      return Number.isFinite(amount) && amount >= 0;
    }),
  dueDate: yup
    .string()
    .required("A data de vencimento é obrigatória.")
    .test("due-valid", "A data de vencimento é inválida.", (value) => !!value && !Number.isNaN(new Date(value).getTime())),
  notes: yup.string().trim().max(1000, "As notas não podem exceder 1000 caracteres.").optional(),
});

const paymentSchema = yup.object({
  amount: yup
    .string()
    .required("O valor é obrigatório.")
    .test("amount-positive", "O valor deve ser maior que zero.", (value) => {
      const amount = Number.parseFloat(value ?? "");
      return Number.isFinite(amount) && amount > 0;
    })
    .test("amount-remaining", "O valor não pode exceder o restante em dívida.", function (value) {
      const remaining = (this.options.context?.remaining as number | undefined) ?? Number.POSITIVE_INFINITY;
      const amount = Number.parseFloat(value ?? "");
      if (!Number.isFinite(amount)) return false;
      return amount <= remaining;
    }),
  method: yup.string().trim().min(1, "O método é obrigatório.").max(50, "O método é demasiado longo.").required("O método é obrigatório."),
  reference: yup.string().trim().max(100, "A referência é demasiado longa.").optional(),
  notes: yup.string().trim().max(500, "As notas não podem exceder 500 caracteres.").optional(),
});

function mapYupErrors<T extends string>(err: unknown): Partial<Record<T, string>> {
  if (!(err instanceof yup.ValidationError)) return {};

  const errors: Partial<Record<T, string>> = {};
  for (const issue of err.inner) {
    if (!issue.path || errors[issue.path as T]) continue;
    errors[issue.path as T] = issue.message;
  }
  if (err.path && !errors[err.path as T]) {
    errors[err.path as T] = err.message;
  }
  return errors;
}

export function InvoicesClient({ canEdit }: { canEdit: boolean }) {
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
  const [invoiceFieldErrors, setInvoiceFieldErrors] = useState<InvoiceFieldErrors>({});
  const [paymentFieldErrors, setPaymentFieldErrors] = useState<PaymentFieldErrors>({});
  const [refreshKey, setRefreshKey] = useState(0);

  async function validateInvoiceField<K extends keyof InvoiceFieldErrors>(field: K, value?: string) {
    const nextForm = value === undefined ? formInv : { ...formInv, [field]: value };

    try {
      await invoiceSchema.validateAt(field, nextForm);
      setInvoiceFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setInvoiceFieldErrors((prev) => ({ ...prev, [field]: err.message }));
      }
    }
  }

  async function validatePaymentField<K extends keyof PaymentFieldErrors>(field: K, value?: string) {
    const nextForm = value === undefined ? formPag : { ...formPag, [field]: value };
    const remaining = modalPag ? Number(modalPag.totalAmount) - Number(modalPag.paidAmount) : Number.POSITIVE_INFINITY;

    try {
      await paymentSchema.validateAt(field, nextForm, { context: { remaining } });
      setPaymentFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setPaymentFieldErrors((prev) => ({ ...prev, [field]: err.message }));
      }
    }
  }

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
    fetch("/api/clientes").then((response) => response.json()).then(setCustomers);
  }, [canEdit]);

  async function saveInvoice() {
    try {
      await invoiceSchema.validate(formInv, { abortEarly: false });
      setInvoiceFieldErrors({});
    } catch (err) {
      setError("");
      setInvoiceFieldErrors(mapYupErrors<keyof InvoiceFieldErrors>(err));
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      customerId: formInv.customerId,
      totalAmount: Number.parseFloat(formInv.totalAmount),
      signalAmount: formInv.signalAmount ? Number.parseFloat(formInv.signalAmount) : 0,
      dueDate: new Date(formInv.dueDate).toISOString(),
      notes: formInv.notes || null,
    };

    const response = await fetch("/api/cobranças", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!response.ok) {
      setError((await response.json()).error ?? "Erro");
      return;
    }

    setModalInv(false);
    setFormInv(EMPTY_INV);
    setInvoiceFieldErrors({});
    load();
    router.refresh();
  }

  async function savePayment() {
    if (!modalPag) return;
    const remaining = Number(modalPag.totalAmount) - Number(modalPag.paidAmount);

    try {
      await paymentSchema.validate(formPag, { abortEarly: false, context: { remaining } });
      setPaymentFieldErrors({});
    } catch (err) {
      setError("");
      setPaymentFieldErrors(mapYupErrors<keyof PaymentFieldErrors>(err));
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      amount: Number.parseFloat(formPag.amount),
      method: formPag.method,
      reference: formPag.reference || null,
      notes: formPag.notes || null,
    };

    const response = await fetch(`/api/cobranças/${modalPag.id}/pagamento`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!response.ok) {
      setError((await response.json()).error ?? "Erro");
      return;
    }

    setModalPag(null);
    setFormPag(EMPTY_PAG);
    setPaymentFieldErrors({});
    load();
  }

  const emAtraso = invoices.filter((invoice) => invoice.status === "VENCIDA");
  const pendentes = invoices.filter((invoice) => invoice.status === "ABERTA" || invoice.status === "PARCIALMENTE_PAGA");
  const pagas = invoices.filter((invoice) => invoice.status === "PAGA" || invoice.status === "CANCELADA");
  const shown = filterStatus ? invoices : [...emAtraso, ...pendentes, ...pagas];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Cobranças</h1>
        {canEdit && (
          <button
            onClick={() => { setError(""); setInvoiceFieldErrors({}); setModalInv(true); }}
            className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700"
          >
            + Nova fatura
          </button>
        )}
      </div>

      <div className="mb-4 flex gap-2 flex-wrap">
        {["", ...Object.keys(STATUS_LABELS)].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`text-xs px-3 py-1.5 rounded-full border ${filterStatus === status ? "bg-rose-600 text-white border-rose-600" : "text-gray-600 hover:border-rose-300"}`}
          >
            {status ? STATUS_LABELS[status as InvoiceStatus] : "Todas"}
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
            {shown.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{invoice.customer.name}</td>
                <td className="px-4 py-3 text-gray-700">€{Number(invoice.totalAmount).toFixed(2)}</td>
                <td className="px-4 py-3 text-green-600">€{Number(invoice.paidAmount).toFixed(2)}</td>
                <td className="px-4 py-3 font-medium text-gray-800">€{(Number(invoice.totalAmount) - Number(invoice.paidAmount)).toFixed(2)}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(invoice.dueDate).toLocaleDateString("pt-PT")}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[invoice.status]}`}>
                    {STATUS_LABELS[invoice.status]}
                  </span>
                </td>
                {canEdit && invoice.status !== "PAGA" && invoice.status !== "CANCELADA" && (
                  <td className="px-4 py-3">
                    <button
                      onClick={() => { setFormPag(EMPTY_PAG); setError(""); setPaymentFieldErrors({}); setModalPag(invoice); }}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Registar pagamento
                    </button>
                  </td>
                )}
                {canEdit && (invoice.status === "PAGA" || invoice.status === "CANCELADA") && <td />}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalInv && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Nova fatura</h2>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Cliente *</label>
              <select
                value={formInv.customerId}
                onChange={(event) => setFormInv((prev) => ({ ...prev, customerId: event.target.value }))}
                onBlur={() => validateInvoiceField("customerId")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              >
                <option value="">Seleccionar…</option>
                {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
              </select>
              {invoiceFieldErrors.customerId && <p className="mt-1 text-xs text-red-500">{invoiceFieldErrors.customerId}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Total (€) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formInv.totalAmount}
                  onChange={(event) => setFormInv((prev) => ({ ...prev, totalAmount: event.target.value }))}
                  onBlur={() => validateInvoiceField("totalAmount")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                {invoiceFieldErrors.totalAmount && <p className="mt-1 text-xs text-red-500">{invoiceFieldErrors.totalAmount}</p>}
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Vencimento *</label>
                <input
                  type="date"
                  value={formInv.dueDate}
                  onChange={(event) => setFormInv((prev) => ({ ...prev, dueDate: event.target.value }))}
                  onBlur={() => validateInvoiceField("dueDate")}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
                />
                {invoiceFieldErrors.dueDate && <p className="mt-1 text-xs text-red-500">{invoiceFieldErrors.dueDate}</p>}
              </div>
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => { setModalInv(false); setInvoiceFieldErrors({}); }} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={saveInvoice} disabled={saving} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A guardar…" : "Criar fatura"}
              </button>
            </div>
          </div>
        </div>
      )}

      {modalPag && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm space-y-4">
            <h2 className="text-lg font-semibold">Registar pagamento</h2>
            <p className="text-xs text-gray-500">{modalPag.customer.name} · Restante: €{(Number(modalPag.totalAmount) - Number(modalPag.paidAmount)).toFixed(2)}</p>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Valor (€) *</label>
              <input
                type="number"
                step="0.01"
                value={formPag.amount}
                onChange={(event) => setFormPag((prev) => ({ ...prev, amount: event.target.value }))}
                onBlur={() => validatePaymentField("amount")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {paymentFieldErrors.amount && <p className="mt-1 text-xs text-red-500">{paymentFieldErrors.amount}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Método *</label>
              <select
                value={formPag.method}
                onChange={(event) => setFormPag((prev) => ({ ...prev, method: event.target.value }))}
                onBlur={() => validatePaymentField("method")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              >
                {["Transferência", "Multibanco", "MB Way", "Numerário", "Outro"].map((method) => <option key={method} value={method}>{method}</option>)}
              </select>
              {paymentFieldErrors.method && <p className="mt-1 text-xs text-red-500">{paymentFieldErrors.method}</p>}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Referência</label>
              <input
                value={formPag.reference}
                onChange={(event) => setFormPag((prev) => ({ ...prev, reference: event.target.value }))}
                onBlur={() => validatePaymentField("reference")}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {paymentFieldErrors.reference && <p className="mt-1 text-xs text-red-500">{paymentFieldErrors.reference}</p>}
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => { setModalPag(null); setPaymentFieldErrors({}); }} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={savePayment} disabled={saving} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A registar…" : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

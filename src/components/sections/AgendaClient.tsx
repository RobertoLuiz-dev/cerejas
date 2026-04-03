"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ScheduleType } from "@prisma/client";

type Schedule = {
  id: string; type: ScheduleType; title: string;
  startAt: string; endAt: string; notes: string | null;
  order: { id: string; customer: { name: string } } | null;
};

const TYPE_LABELS: Record<ScheduleType, string> = {
  PRODUCAO: "Produção", ENTREGA: "Entrega", EVENTO: "Evento",
};
const TYPE_COLORS: Record<ScheduleType, string> = {
  PRODUCAO: "bg-yellow-100 text-yellow-700",
  ENTREGA: "bg-blue-100 text-blue-700",
  EVENTO: "bg-rose-100 text-rose-700",
};

const EMPTY = { type: "PRODUCAO" as ScheduleType, title: "", startAt: "", endAt: "", notes: "", orderId: "" };

export function AgendaClient({ canEdit }: { canEdit: boolean }) {
  const router = useRouter();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/agenda");
    if (res.ok) setSchedules(await res.json());
  }, []);

  useEffect(() => { load(); }, [load]);

  async function save() {
    setSaving(true); setError("");
    const payload = {
      ...form,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : undefined,
      endAt: form.endAt ? new Date(form.endAt).toISOString() : undefined,
      orderId: form.orderId || null,
    };
    const res = await fetch("/api/agenda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setSaving(false);
    if (!res.ok) { setError((await res.json()).error ?? "Erro"); return; }
    setModal(false); setForm(EMPTY); load(); router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Eliminar esta entrada da agenda?")) return;
    await fetch(`/api/agenda/${id}`, { method: "DELETE" });
    load();
  }

  const grouped = schedules.reduce<Record<string, Schedule[]>>((acc, s) => {
    const day = new Date(s.startAt).toLocaleDateString("pt-PT", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    (acc[day] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Agenda</h1>
        {canEdit && (
          <button onClick={() => { setError(""); setModal(true); }} className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700">
            + Nova entrada
          </button>
        )}
      </div>

      {schedules.length === 0 && <p className="text-gray-400 text-sm">Nenhuma entrada na agenda.</p>}

      <div className="space-y-6">
        {Object.entries(grouped).map(([day, items]) => (
          <div key={day}>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 capitalize">{day}</h3>
            <div className="space-y-2">
              {items.map(s => (
                <div key={s.id} className="bg-white border rounded-xl px-4 py-3 flex items-start justify-between gap-4">
                  <div className="flex gap-3 items-start">
                    <span className={`mt-0.5 text-xs px-2 py-1 rounded-full font-medium ${TYPE_COLORS[s.type]}`}>
                      {TYPE_LABELS[s.type]}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{s.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {new Date(s.startAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
                        {" → "}
                        {new Date(s.endAt).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
                        {s.order ? ` · ${s.order.customer.name}` : ""}
                      </p>
                      {s.notes && <p className="text-xs text-gray-400 mt-1">{s.notes}</p>}
                    </div>
                  </div>
                  {canEdit && (
                    <button onClick={() => remove(s.id)} className="text-xs text-gray-400 hover:text-red-500 shrink-0">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Nova entrada na agenda</h2>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tipo *</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ScheduleType }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Título *</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Início *</label>
                <input type="datetime-local" value={form.startAt} onChange={e => setForm(f => ({ ...f, startAt: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Fim *</label>
                <input type="datetime-local" value={form.endAt} onChange={e => setForm(f => ({ ...f, endAt: e.target.value }))}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Notas</label>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setModal(false)} className="text-sm text-gray-500 px-4 py-2 rounded-lg hover:bg-gray-100">Cancelar</button>
              <button onClick={save} disabled={saving || !form.title || !form.startAt || !form.endAt}
                className="bg-rose-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                {saving ? "A guardar…" : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

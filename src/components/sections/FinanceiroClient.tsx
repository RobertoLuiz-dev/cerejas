"use client";
import { useState, useEffect } from "react";

type KPIs = { faturamento: number; recebido: number; aReceber: number; inadimplencia: number };
type CashEntry = { id: string; type: "RECEITA" | "DESPESA"; description: string; amount: number | string; entryDate: string };

const KPI_CONFIG = [
  { key: "faturamento", label: "Faturamento", color: "text-gray-800" },
  { key: "recebido", label: "Recebido", color: "text-green-600" },
  { key: "aReceber", label: "A receber", color: "text-blue-600" },
  { key: "inadimplencia", label: "Inadimplência", color: "text-red-600" },
] as const;

export function FinanceiroClient() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [entries, setEntries] = useState<CashEntry[]>([]);

  useEffect(() => {
    fetch("/api/financeiro")
      .then(r => r.json())
      .then(data => {
        setKpis({ faturamento: data.faturamento, recebido: data.recebido, aReceber: data.aReceber, inadimplencia: data.inadimplencia });
        setEntries(data.recentEntries ?? []);
      });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 mb-6">Financeiro</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {KPI_CONFIG.map(({ key, label, color }) => (
          <div key={key} className="border rounded-xl p-5 bg-white">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>
              {kpis ? `€${kpis[key].toLocaleString("pt-PT", { minimumFractionDigits: 2 })}` : "€ —"}
            </p>
          </div>
        ))}
      </div>

      {entries.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Lançamentos recentes</h2>
          <div className="border rounded-xl overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Tipo</th>
                  <th className="text-left px-4 py-3">Descrição</th>
                  <th className="text-left px-4 py-3">Data</th>
                  <th className="text-right px-4 py-3">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${e.type === "RECEITA" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {e.type === "RECEITA" ? "Receita" : "Despesa"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{e.description}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(e.entryDate).toLocaleDateString("pt-PT")}</td>
                    <td className={`px-4 py-3 text-right font-medium ${e.type === "RECEITA" ? "text-green-600" : "text-red-600"}`}>
                      {e.type === "RECEITA" ? "+" : "−"}€{Number(e.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {entries.length === 0 && kpis && (
        <p className="text-gray-400 text-sm">Nenhum lançamento registado.</p>
      )}
    </div>
  );
}

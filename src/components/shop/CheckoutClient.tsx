"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type CartItem = {
  productId: string;
  name: string;
  unitPrice: number;
  unit: string;
  quantity: number;
};

const STORAGE_KEY = "cerejas.cart.v1";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function CheckoutClient() {
  const [cart] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw) as CartItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
      return [];
    }
  });

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [cart],
  );

  return (
    <section className="max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold text-gray-900">Checkout</h1>
      <p className="mt-2 text-sm text-gray-600">
        Revê o teu carrinho. Na próxima etapa vamos ligar o pagamento (cartão, MB Way e referência Multibanco).
      </p>

      {cart.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-5 text-sm text-gray-600">
          O carrinho está vazio. Adiciona produtos primeiro na loja.
          <div className="mt-3">
            <Link href="/shop" className="text-rose-600 underline">
              Ir para a loja
            </Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {cart.map((item) => (
              <li key={item.productId} className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">{item.name}</p>
                  <p className="text-sm text-gray-700">{item.quantity} x {formatCurrency(item.unitPrice)}</p>
                </div>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  Subtotal: {formatCurrency(item.quantity * item.unitPrice)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-between border-t border-gray-200 pt-4">
            <span className="text-sm text-gray-600">Total</span>
            <span className="text-lg font-bold text-gray-900">{formatCurrency(total)}</span>
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            Implementação em progresso: criação automática do pedido e pagamento online serão ligados na próxima fase.
          </p>
        </>
      )}
    </section>
  );
}

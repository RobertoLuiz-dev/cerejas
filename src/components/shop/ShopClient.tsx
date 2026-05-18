"use client";

import { useEffect, useMemo, useState } from "react";

type Product = {
  id: string;
  name: string;
  description: string | null;
  unitPrice: number;
  unit: string;
};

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

export function ShopClient({ products }: { products: Product[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setHydrated(true);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as CartItem[];
      if (Array.isArray(parsed)) setCart(parsed);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    window.dispatchEvent(new Event("cart:updated"));
  }, [cart, hydrated]);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [cart],
  );

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unitPrice: product.unitPrice,
          unit: product.unit,
          quantity: 1,
        },
      ];
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    setCart((prev) =>
      prev
        .map((item) => (item.productId === productId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  return (
    <section>
      <h1 className="font-[var(--font-playfair)] text-4xl text-zinc-900">Loja Cereja&apos;s</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Escolhe os produtos e adiciona ao carrinho. O resumo está sempre disponível no topo.
      </p>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-rose-100 bg-white px-4 py-3 text-sm">
        <span className="text-zinc-600">{cart.reduce((sum, item) => sum + item.quantity, 0)} item(ns) no carrinho</span>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-zinc-900">{formatCurrency(total)}</span>
          <button
            type="button"
            onClick={() => setCart([])}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            Limpar
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => {
          const qty = cart.find((item) => item.productId === product.id)?.quantity ?? 0;
          return (
            <article
              key={product.id}
              className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm transition hover:border-rose-200 hover:shadow"
            >
              <h2 className="text-lg font-semibold text-zinc-900">{product.name}</h2>
              <p className="mt-2 min-h-12 text-sm text-zinc-600">{product.description ?? "Sem descrição."}</p>
              <p className="mt-4 text-xl font-bold text-rose-700">{formatCurrency(product.unitPrice)}</p>
              <p className="text-xs text-zinc-500">por {product.unit}</p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, qty - 1)}
                  className="h-9 w-9 rounded-lg border border-zinc-300 text-sm disabled:opacity-40"
                  disabled={qty === 0}
                >
                  −
                </button>
                <span className="text-sm font-semibold text-zinc-800">{qty}</span>
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="h-9 w-9 rounded-lg border border-zinc-300 text-sm"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="ml-auto rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
                >
                  Adicionar
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-rose-200 bg-white p-6 text-sm text-zinc-600">
          Ainda não há produtos ativos no catálogo.
        </div>
      ) : null}
    </section>
  );
}

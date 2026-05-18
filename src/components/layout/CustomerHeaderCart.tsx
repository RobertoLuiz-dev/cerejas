"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type CartItem = {
  productId: string;
  name: string;
  unitPrice: number;
  unit: string;
  quantity: number;
};

const STORAGE_KEY = "cerejas.cart.v1";

function readCart(): CartItem[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

export function CustomerHeaderCart() {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    function syncFromStorage() {
      setCart(readCart());
    }

    syncFromStorage();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("cart:updated", syncFromStorage);

    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("cart:updated", syncFromStorage);
    };
  }, []);

  const itemCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  );

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [cart],
  );

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-white px-4 py-3 shadow-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Carrinho</p>
        <p className="text-sm text-gray-700">
          {itemCount} item(ns) · <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
        </p>
      </div>
      <Link
        href="/customer/checkout"
        className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
      >
        Ver encomenda
      </Link>
    </header>
  );
}

"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-rose-50 hover:text-rose-600"
    >
      Sair
    </button>
  );
}

"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "A autenticação não está totalmente configurada. Tente novamente em instantes.",
  AccessDenied: "Acesso negado. Verifique os seus dados e tente novamente.",
};

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") ?? "";
  const message = ERROR_MESSAGES[error] ?? "Ocorreu um problema ao iniciar sessão. Tente novamente.";

  return (
    <main className="min-h-screen flex items-center justify-center bg-rose-50">
      <div className="bg-white rounded-2xl shadow p-8 text-center space-y-4">
        <h1 className="text-xl font-bold text-red-600">Erro de autenticação</h1>
        <p className="text-gray-500 text-sm">{message}</p>
        <Link href="/?auth=1" className="text-rose-500 underline text-sm">
          Voltar ao login
        </Link>
      </div>
    </main>
  );
}

export default function AuthError() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-rose-50">
          <div className="bg-white rounded-2xl shadow p-8 text-center">
            <p className="text-gray-500 text-sm">A carregar...</p>
          </div>
        </main>
      }
    >
      <AuthErrorContent />
    </Suspense>
  );
}

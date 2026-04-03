"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AuthForm } from "@/components/auth/AuthForm";

type AuthModalProps = {
  open: boolean;
  callbackUrl: string;
  onClose: () => void;
  initialMode?: "login" | "register";
};

export function AuthModal({ open, callbackUrl, onClose, initialMode = "login" }: AuthModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onEscape);

    return () => {
      document.removeEventListener("keydown", onEscape);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white shadow-xl overflow-y-auto max-h-[calc(100dvh-2rem)] p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex justify-center mb-4">
          <Image
            src="/logo-cerejas.svg"
            alt="Cerejas Doceria"
            width={190}
            height={52}
            className="h-11 w-auto"
            priority
          />
        </div>
        <p className="text-center text-sm text-gray-500 mb-5">Gestão de encomendas e eventos</p>
        <AuthForm callbackUrl={callbackUrl} onAuthenticated={onClose} initialMode={initialMode} />
      </div>
    </div>,
    document.body
  );
}

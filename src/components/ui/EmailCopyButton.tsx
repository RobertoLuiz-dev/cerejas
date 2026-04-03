"use client";

import { useEffect, useRef, useState } from "react";

type EmailCopyButtonProps = {
  email: string;
  className?: string;
};

async function copyWithFallback(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  return ok;
}

export default function EmailCopyButton({ email, className }: EmailCopyButtonProps) {
  const [notice, setNotice] = useState("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    try {
      const copied = await copyWithFallback(email);
      setNotice(copied ? "Email copiado." : "Nao foi possivel copiar automaticamente.");
    } catch {
      setNotice("Nao foi possivel copiar automaticamente.");
    }

    timeoutRef.current = window.setTimeout(() => {
      setNotice("");
    }, 2800);
  }

  return (
    <div className="relative">
      <button type="button" onClick={handleCopy} className={className}>
        <span className="sr-only">Copiar email</span>
        <span aria-hidden>✉</span>
      </button>
      <p
        role="status"
        aria-live="polite"
        className={`pointer-events-none absolute -top-12 left-1/2 w-max -translate-x-1/2 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-semibold text-white shadow-lg transition ${
          notice ? "opacity-100" : "opacity-0"
        }`}
      >
        {notice || "..."}
      </p>
    </div>
  );
}

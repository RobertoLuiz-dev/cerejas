"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AuthModal } from "@/components/auth/AuthModal";

function AuthModalGateContent() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const shouldOpen = searchParams.get("auth") === "1";
  const callbackRaw = searchParams.get("callbackUrl");
  const callbackUrl = callbackRaw?.startsWith("/") ? callbackRaw : "/staff";
  const mode = searchParams.get("mode") === "register" ? "register" : "login";

  function closeModal() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("auth");
    params.delete("callbackUrl");
    params.delete("mode");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return <AuthModal open={shouldOpen} callbackUrl={callbackUrl} onClose={closeModal} initialMode={mode} />;
}

export function AuthModalGate() {
  return (
    <Suspense fallback={null}>
      <AuthModalGateContent />
    </Suspense>
  );
}

"use client";

import { useRouter } from "next/navigation";

export function ConsultantLogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-full border border-[var(--blush)] px-3 py-1"
      onClick={async () => {
        await fetch("/api/consultor/logout", { method: "POST" });
        router.push("/consultor");
        router.refresh();
      }}
    >
      Sair
    </button>
  );
}

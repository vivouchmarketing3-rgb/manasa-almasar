"use client";

import { useRouter } from "next/navigation";
import { authService } from "@/services/auth/auth-service";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function handleClick() {
    await authService.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button onClick={handleClick} className={className ?? "text-sm text-brand-red"}>
      تسجيل الخروج
    </button>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./useAuth";
import type { AppRole } from "@/lib/auth/roles";

/** Client-side redirect guard for use inside client components. Server
 * components should prefer lib/auth/guards.ts (requireRole) instead. */
export function useRoleGuard(...roles: AppRole[]) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!roles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, isLoading, roles, router]);

  return { user, isLoading };
}

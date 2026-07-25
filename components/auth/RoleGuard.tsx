"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/hooks/auth/useAuth";
import type { AppRole } from "@/lib/auth/roles";
import { LoadingScreen } from "./LoadingScreen";
import { UnauthorizedScreen } from "./UnauthorizedScreen";

/** Client-side conditional render guard — hides children instead of redirecting.
 * Use lib/auth/guards.ts on the server for real access control; this is for UI only. */
export function RoleGuard({ roles, children }: { roles: AppRole[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!user || !roles.includes(user.role)) return <UnauthorizedScreen />;

  return <>{children}</>;
}

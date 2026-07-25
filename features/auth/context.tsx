"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AppRole } from "@/lib/auth/roles";

interface AuthUser {
  id: string;
  email: string | null;
  role: AppRole;
  tenantId: string | null;
  fullName: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({ user: null, isLoading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        if (isMounted) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      // Cast to a minimal shape: lib/supabase/database.types.ts is a hand-written
      // stub until `supabase gen types` runs against a real linked project.
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, tenant_id, full_name")
        .eq("id", authUser.id)
        .single<{ role: AppRole; tenant_id: string | null; full_name: string }>();

      if (isMounted) {
        setUser(
          profile
            ? {
                id: authUser.id,
                email: authUser.email ?? null,
                role: profile.role as AppRole,
                tenantId: profile.tenant_id,
                fullName: profile.full_name,
              }
            : null
        );
        setIsLoading(false);
      }
    }

    loadUser();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <AuthContext.Provider value={{ user, isLoading }}>{children}</AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}

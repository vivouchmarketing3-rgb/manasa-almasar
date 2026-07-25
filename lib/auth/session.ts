import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "./roles";

export interface AppSession {
  userId: string;
  role: AppRole;
  tenantId: string | null;
  fullName: string;
}

/** Reads the current session + profile row. Returns null if signed out. */
export async function getSession(): Promise<AppSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Cast to a minimal shape: lib/supabase/database.types.ts is a hand-written
  // stub until `supabase gen types` runs against a real linked project.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, tenant_id, full_name")
    .eq("id", user.id)
    .single<{ role: AppRole; tenant_id: string | null; full_name: string }>();

  if (!profile) return null;

  return {
    userId: user.id,
    role: profile.role,
    tenantId: profile.tenant_id,
    fullName: profile.full_name,
  };
}

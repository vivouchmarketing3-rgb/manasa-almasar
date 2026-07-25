import { createClient } from "@/lib/supabase/client";

const REMEMBER_ME_KEY = "manasa_remember_me";

/** Thin client-side wrapper so components don't touch cookies directly. */
export const authService = {
  setRememberMe(value: boolean) {
    if (typeof document === "undefined") return;
    const maxAge = value ? 60 * 60 * 24 * 30 : 0; // 30 days or expire immediately
    document.cookie = `${REMEMBER_ME_KEY}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
  },

  getRememberMe(): boolean {
    if (typeof document === "undefined") return false;
    return document.cookie.includes(`${REMEMBER_ME_KEY}=true`);
  },

  async signInWithPassword(email: string, password: string, rememberMe: boolean) {
    const supabase = createClient();
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (!result.error) {
      this.setRememberMe(rememberMe);
    }
    return result;
  },

  async signOut() {
    const supabase = createClient();
    this.setRememberMe(false);
    return supabase.auth.signOut();
  },
};

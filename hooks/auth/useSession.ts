import { useAuth } from "./useAuth";

/** Alias kept for readability at call sites that only care about the session shape. */
export function useSession() {
  return useAuth();
}

import { useAuthContext } from "@/features/auth/context";

export function useAuth() {
  const { user, isLoading } = useAuthContext();
  return { user, isSignedIn: !!user, isLoading };
}

import { useAuth } from "./useAuth";
import { roleHasPermission, type PermissionCode } from "@/lib/auth/roles";

export function usePermission(permission: PermissionCode): boolean {
  const { user } = useAuth();
  if (!user) return false;
  return roleHasPermission(user.role, permission);
}

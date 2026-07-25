import { redirect } from "next/navigation";
import { getSession, type AppSession } from "./session";
import { roleHasPermission, type AppRole, type PermissionCode } from "./roles";

/** Use at the top of a Server Component/Action to require any signed-in user. */
export async function requireAuth(): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** Require one of a specific set of roles. */
export async function requireRole(...roles: AppRole[]): Promise<AppSession> {
  const session = await requireAuth();
  if (!roles.includes(session.role)) redirect("/unauthorized");
  return session;
}

/** Require a specific permission code, resolved through the role matrix. */
export async function requirePermission(permission: PermissionCode): Promise<AppSession> {
  const session = await requireAuth();
  if (!roleHasPermission(session.role, permission)) redirect("/unauthorized");
  return session;
}

/** Use on auth pages (login/register) to bounce already-signed-in users away. */
export async function requireGuest(): Promise<void> {
  const session = await getSession();
  if (session) redirect("/dashboard");
}

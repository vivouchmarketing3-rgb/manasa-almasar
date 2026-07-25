// Single source of truth for roles + the permission-matrix.
// "guest" is a virtual role (not stored in DB) for signed-out visitors.
export type AppRole =
  | "guest" | "super_admin" | "school_admin" | "content_manager" | "content_reviewer"
  | "teacher" | "teaching_assistant" | "parent" | "student"
  | "sales" | "support" | "finance";

export const PERMISSIONS = {
  "content.lesson.create": ["super_admin", "content_manager"],
  "content.lesson.publish": ["super_admin", "content_manager"],
  "content.lesson.review": ["super_admin", "content_reviewer"],
  "users.manage": ["super_admin", "school_admin"],
  "reports.view": ["super_admin", "school_admin", "teacher"],
  "subscriptions.manage": ["super_admin", "finance"],
  "support.manage": ["super_admin", "support"],
} as const;

export type PermissionCode = keyof typeof PERMISSIONS;

export function roleHasPermission(role: AppRole, permission: PermissionCode): boolean {
  return (PERMISSIONS[permission] as readonly AppRole[]).includes(role);
}

export const ROLE_HOME: Record<AppRole, string> = {
  guest: "/login",
  super_admin: "/admin/dashboard",
  school_admin: "/admin/dashboard",
  content_manager: "/admin/dashboard",
  content_reviewer: "/admin/dashboard",
  teacher: "/teacher/dashboard",
  teaching_assistant: "/teacher/dashboard",
  parent: "/parent/dashboard",
  student: "/dashboard",
  sales: "/admin/dashboard",
  support: "/admin/dashboard",
  finance: "/admin/dashboard",
};

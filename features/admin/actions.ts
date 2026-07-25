"use server";

import { revalidatePath } from "next/cache";
import { requirePermission, requireAuth } from "@/lib/auth/guards";
import {
  setUserActive as setUserActiveQuery,
  createLesson as createLessonQuery,
  publishLesson as publishLessonQuery,
} from "@/lib/data/admin-queries";
import { createTenant as createTenantQuery, setTenantActive, assignUserToTenant as assignUserToTenantQuery } from "@/lib/data/tenant-queries";
import { requireRole } from "@/lib/auth/guards";

export async function setUserActive(userId: string, isActive: boolean) {
  await requirePermission("users.manage");
  await setUserActiveQuery(userId, isActive);
  revalidatePath("/admin/users");
}

export async function assignUserToTenant(userId: string, tenantId: string | null) {
  await requireRole("super_admin"); // only super_admin moves people between schools
  await assignUserToTenantQuery(userId, tenantId);
  revalidatePath("/admin/users");
}

export async function createTenantAction(input: { name: string; type: "school" | "educational_center" }) {
  await requireRole("super_admin");
  const id = await createTenantQuery(input);
  revalidatePath("/admin/schools");
  return id;
}

export async function setTenantActiveAction(tenantId: string, isActive: boolean) {
  await requireRole("super_admin");
  await setTenantActive(tenantId, isActive);
  revalidatePath("/admin/schools");
}

export async function createLessonAction(input: { unitId: string; title: string; orderIndex: number }) {
  const session = await requirePermission("content.lesson.create");
  const lessonId = await createLessonQuery({ ...input, createdBy: session.userId });
  revalidatePath("/admin/content");
  return lessonId;
}

export async function publishLessonAction(lessonId: string, isPublished: boolean) {
  await requirePermission("content.lesson.publish");
  await publishLessonQuery(lessonId, isPublished);
  revalidatePath("/admin/content");
}

// Kept for symmetry with other feature modules — confirms an admin session
// exists before any admin server action runs, even ones without a specific
// permission code yet.
export async function ensureAdminSession() {
  return requireAuth();
}

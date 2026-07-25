import { createClient } from "@/lib/supabase/server";

// NOTE: lib/supabase/database.types.ts is a hand-written stub (only the
// tables Phases 3-4 touch). Its Row/Insert typing doesn't yet fully satisfy
// postgrest-js's select-query-parser generics, so every query here pins its
// shape explicitly with .returns<T>() / .single<T>() rather than relying on
// inference. Once real types are generated via the Supabase CLI
// (see supabase/README.md), these overrides can be removed.

export interface AdminOverviewStats {
  totalStudents: number;
  totalTeachers: number;
  totalLessons: number;
  publishedLessons: number;
}

export async function getAdminOverviewStats(tenantId?: string | null): Promise<AdminOverviewStats> {
  const supabase = await createClient();

  let studentQuery = supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student");
  let teacherQuery = supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "teacher");
  if (tenantId) {
    studentQuery = studentQuery.eq("tenant_id", tenantId);
    teacherQuery = teacherQuery.eq("tenant_id", tenantId);
  }

  // Lesson counts are intentionally NOT tenant-scoped: content (curricula/
  // units/lessons) is shared across every school via the curriculum model,
  // not owned per-tenant — only people (students/teachers) belong to a tenant.
  const [{ count: totalStudents }, { count: totalTeachers }, { count: totalLessons }, { count: publishedLessons }] =
    await Promise.all([
      studentQuery,
      teacherQuery,
      supabase.from("lessons").select("id", { count: "exact", head: true }),
      supabase.from("lessons").select("id", { count: "exact", head: true }).eq("is_published", true),
    ]);

  return {
    totalStudents: totalStudents ?? 0,
    totalTeachers: totalTeachers ?? 0,
    totalLessons: totalLessons ?? 0,
    publishedLessons: publishedLessons ?? 0,
  };
}

export interface AdminUserRow {
  id: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  tenant_id: string | null;
}

export async function listUsers(
  params: { role?: string; search?: string; tenantId?: string } = {}
): Promise<AdminUserRow[]> {
  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("id, full_name, role, is_active, created_at, tenant_id")
    .order("created_at", { ascending: false })
    .limit(100);

  if (params.role) query = query.eq("role", params.role);
  if (params.search) query = query.ilike("full_name", `%${params.search}%`);
  if (params.tenantId) query = query.eq("tenant_id", params.tenantId);

  const { data, error } = await query.returns<AdminUserRow[]>();
  if (error) throw error;
  return data ?? [];
}

export async function setUserActive(userId: string, isActive: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive } as never)
    .eq("id", userId);
  if (error) throw error;
}

export interface AdminLessonRow {
  id: string;
  title: string;
  order_index: number;
  is_published: boolean;
  unit_id: string;
  updated_at: string;
}

export async function listLessons(params: { unitId?: string } = {}): Promise<AdminLessonRow[]> {
  const supabase = await createClient();
  let query = supabase
    .from("lessons")
    .select("id, title, order_index, is_published, unit_id, updated_at")
    .order("order_index", { ascending: true });

  if (params.unitId) query = query.eq("unit_id", params.unitId);

  const { data, error } = await query.returns<AdminLessonRow[]>();
  if (error) throw error;
  return data ?? [];
}

export async function createLesson(input: {
  unitId: string;
  title: string;
  orderIndex: number;
  createdBy: string;
}): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lessons")
    .insert({
      unit_id: input.unitId,
      title: input.title,
      order_index: input.orderIndex,
      content_json: {},
      is_published: false,
      created_by: input.createdBy,
    } as never)
    .select("id")
    .single<{ id: string }>();

  if (error) throw error;
  return data.id;
}

export async function publishLesson(lessonId: string, isPublished: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("lessons")
    .update({ is_published: isPublished } as never)
    .eq("id", lessonId);
  if (error) throw error;
}

export interface UnitOption {
  id: string;
  name: string;
  grade_name: string;
  subject_name: string;
}

export async function listUnitsForPicker(): Promise<UnitOption[]> {
  const supabase = await createClient();

  const { data: units, error } = await supabase
    .from("units")
    .select("id, name, grade_id, subject_id")
    .order("order_index", { ascending: true })
    .returns<{ id: string; name: string; grade_id: string; subject_id: string }[]>();
  if (error) throw error;

  const { data: grades } = await supabase
    .from("grades")
    .select("id, name")
    .returns<{ id: string; name: string }[]>();
  const { data: subjects } = await supabase
    .from("subjects")
    .select("id, name")
    .returns<{ id: string; name: string }[]>();

  const gradeMap = new Map((grades ?? []).map((g) => [g.id, g.name]));
  const subjectMap = new Map((subjects ?? []).map((s) => [s.id, s.name]));

  return (units ?? []).map((u) => ({
    id: u.id,
    name: u.name,
    grade_name: gradeMap.get(u.grade_id) ?? "",
    subject_name: subjectMap.get(u.subject_id) ?? "",
  }));
}

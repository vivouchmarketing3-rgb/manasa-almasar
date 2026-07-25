import { createClient } from "@/lib/supabase/server";

// Same note as the other data-query files: database.types.ts is a
// hand-written stub, so queries here pin their shape explicitly.

export interface ParentChildRow {
  id: string;
  fullName: string;
}

export async function listMyChildren(parentId: string): Promise<ParentChildRow[]> {
  const supabase = await createClient();

  const { data: links } = await supabase
    .from("student_parent")
    .select("student_id")
    .eq("parent_id", parentId)
    .returns<{ student_id: string }[]>();

  const studentIds = (links ?? []).map((l) => l.student_id);
  if (studentIds.length === 0) return [];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", studentIds)
    .returns<{ id: string; full_name: string }[]>();

  return (profiles ?? []).map((p) => ({ id: p.id, fullName: p.full_name }));
}

export interface ChildProgressSummary {
  xp: number;
  coins: number;
  level: number;
  currentStreak: number;
  completedLessons: number;
  averageScore: number | null;
}

export async function getChildProgressSummary(studentId: string): Promise<ChildProgressSummary> {
  const supabase = await createClient();

  const { data: stats } = await supabase
    .from("student_stats")
    .select("xp, coins, level, current_streak")
    .eq("student_id", studentId)
    .single<{ xp: number; coins: number; level: number; current_streak: number }>();

  const { data: progress } = await supabase
    .from("student_progress")
    .select("is_completed, score")
    .eq("student_id", studentId)
    .returns<{ is_completed: boolean; score: number | null }[]>();

  const completed = (progress ?? []).filter((p) => p.is_completed);
  const scored = completed.filter((p) => p.score !== null);
  const averageScore =
    scored.length > 0 ? Math.round(scored.reduce((sum, p) => sum + (p.score ?? 0), 0) / scored.length) : null;

  return {
    xp: stats?.xp ?? 0,
    coins: stats?.coins ?? 0,
    level: stats?.level ?? 1,
    currentStreak: stats?.current_streak ?? 0,
    completedLessons: completed.length,
    averageScore,
  };
}

export interface ChildRecentActivity {
  lessonTitle: string;
  completedAt: string;
  score: number | null;
}

export async function getChildRecentActivity(studentId: string, limit = 10): Promise<ChildRecentActivity[]> {
  const supabase = await createClient();

  const { data: progress } = await supabase
    .from("student_progress")
    .select("lesson_id, completed_at, score")
    .eq("student_id", studentId)
    .eq("is_completed", true)
    .order("completed_at", { ascending: false })
    .limit(limit)
    .returns<{ lesson_id: string; completed_at: string | null; score: number | null }[]>();

  const lessonIds = (progress ?? []).map((p) => p.lesson_id);
  const { data: lessons } =
    lessonIds.length > 0
      ? await supabase
          .from("lessons")
          .select("id, title")
          .in("id", lessonIds)
          .returns<{ id: string; title: string }[]>()
      : { data: [] as { id: string; title: string }[] };

  const titleMap = new Map((lessons ?? []).map((l) => [l.id, l.title]));

  return (progress ?? []).map((p) => ({
    lessonTitle: titleMap.get(p.lesson_id) ?? "—",
    completedAt: p.completed_at ?? "",
    score: p.score,
  }));
}

import { createClient } from "@/lib/supabase/server";

// See the note at the top of admin-queries.ts: database.types.ts is a hand-
// written stub, so queries here pin their shape explicitly with
// .returns<T>() / .single<T>() instead of relying on inference.

export interface StudentStats {
  xp: number;
  coins: number;
  level: number;
  currentStreak: number;
}

export async function getStudentStats(studentId: string): Promise<StudentStats> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("student_stats")
    .select("xp, coins, level, current_streak")
    .eq("student_id", studentId)
    .single<{ xp: number; coins: number; level: number; current_streak: number }>();

  return {
    xp: data?.xp ?? 0,
    coins: data?.coins ?? 0,
    level: data?.level ?? 1,
    currentStreak: data?.current_streak ?? 0,
  };
}

export interface GradeSubjectOption {
  gradeId: string;
  gradeName: string;
  subjectId: string;
  subjectName: string;
  colorHex: string | null;
}

export async function listGradeSubjects(): Promise<GradeSubjectOption[]> {
  const supabase = await createClient();
  const [{ data: grades }, { data: subjects }] = await Promise.all([
    supabase
      .from("grades")
      .select("id, name")
      .order("order_index", { ascending: true })
      .returns<{ id: string; name: string }[]>(),
    supabase
      .from("subjects")
      .select("id, name, color_hex")
      .returns<{ id: string; name: string; color_hex: string | null }[]>(),
  ]);

  const options: GradeSubjectOption[] = [];
  for (const grade of grades ?? []) {
    for (const subject of subjects ?? []) {
      options.push({
        gradeId: grade.id,
        gradeName: grade.name,
        subjectId: subject.id,
        subjectName: subject.name,
        colorHex: subject.color_hex,
      });
    }
  }
  return options;
}

export interface ShopItem {
  id: string;
  name: string;
  priceCoins: number;
  iconUrl: string | null;
  isOwned: boolean;
}

export async function listShopItems(studentId: string): Promise<ShopItem[]> {
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("shop_items")
    .select("id, name, price_coins, icon_url, is_active")
    .eq("is_active", true)
    .returns<{ id: string; name: string; price_coins: number; icon_url: string | null; is_active: boolean }[]>();

  const { data: purchases } = await supabase
    .from("student_purchases")
    .select("item_id")
    .eq("student_id", studentId)
    .returns<{ item_id: string }[]>();

  const ownedSet = new Set((purchases ?? []).map((p) => p.item_id));

  return (items ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    priceCoins: item.price_coins,
    iconUrl: item.icon_url,
    isOwned: ownedSet.has(item.id),
  }));
}

export async function purchaseShopItem(studentId: string, itemId: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();

  const { data: item } = await supabase
    .from("shop_items")
    .select("price_coins")
    .eq("id", itemId)
    .single<{ price_coins: number }>();
  if (!item) return { ok: false, error: "العنصر غير موجود" };

  const { data: stats } = await supabase
    .from("student_stats")
    .select("coins")
    .eq("student_id", studentId)
    .single<{ coins: number }>();
  const currentCoins = stats?.coins ?? 0;

  if (currentCoins < item.price_coins) {
    return { ok: false, error: "العملات غير كافية" };
  }

  await supabase.from("student_purchases").insert({ student_id: studentId, item_id: itemId } as never);
  await supabase
    .from("student_stats")
    .upsert({ student_id: studentId, coins: currentCoins - item.price_coins } as never);

  return { ok: true };
}

export interface StudentBadge {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  earnedAt: string;
}

export async function listStudentBadges(studentId: string): Promise<StudentBadge[]> {
  const supabase = await createClient();

  const { data: earned } = await supabase
    .from("student_badges")
    .select("badge_id, earned_at")
    .eq("student_id", studentId)
    .returns<{ badge_id: string; earned_at: string }[]>();

  const { data: badges } = await supabase
    .from("badges")
    .select("id, name, description, icon_url")
    .returns<{ id: string; name: string; description: string | null; icon_url: string | null }[]>();

  const badgeMap = new Map((badges ?? []).map((b) => [b.id, b]));

  return (earned ?? [])
    .map((e) => {
      const badge = badgeMap.get(e.badge_id);
      if (!badge) return null;
      return { id: badge.id, name: badge.name, description: badge.description, iconUrl: badge.icon_url, earnedAt: e.earned_at };
    })
    .filter((b): b is StudentBadge => b !== null);
}

export interface UnitListItem {
  id: string;
  name: string;
  orderIndex: number;
}

export async function listUnitsForGradeSubject(gradeId: string, subjectId: string): Promise<UnitListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("units")
    .select("id, name, order_index")
    .eq("grade_id", gradeId)
    .eq("subject_id", subjectId)
    .order("order_index", { ascending: true })
    .returns<{ id: string; name: string; order_index: number }[]>();

  if (error) throw error;
  return (data ?? []).map((u) => ({ id: u.id, name: u.name, orderIndex: u.order_index }));
}

export interface LessonListItem {
  id: string;
  title: string;
  orderIndex: number;
  isCompleted: boolean;
}

/** Lessons in a unit, with per-student completion + gating: a lesson is
 * locked until every earlier lesson in the unit is completed. */
export async function listLessonsForStudent(
  unitId: string,
  studentId: string
): Promise<(LessonListItem & { isLocked: boolean })[]> {
  const supabase = await createClient();

  const { data: lessons } = await supabase
    .from("lessons")
    .select("id, title, order_index")
    .eq("unit_id", unitId)
    .eq("is_published", true)
    .order("order_index", { ascending: true })
    .returns<{ id: string; title: string; order_index: number }[]>();

  const { data: progress } = await supabase
    .from("student_progress")
    .select("lesson_id, is_completed")
    .eq("student_id", studentId)
    .returns<{ lesson_id: string; is_completed: boolean }[]>();

  const completedSet = new Set((progress ?? []).filter((p) => p.is_completed).map((p) => p.lesson_id));

  let previousCompleted = true; // first lesson is always unlocked
  return (lessons ?? []).map((lesson) => {
    const isCompleted = completedSet.has(lesson.id);
    const isLocked = !previousCompleted;
    previousCompleted = isCompleted;
    return { id: lesson.id, title: lesson.title, orderIndex: lesson.order_index, isCompleted, isLocked };
  });
}

export interface LessonContent {
  id: string;
  title: string;
  content_json: unknown;
}

export async function getLessonContent(lessonId: string): Promise<LessonContent> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lessons")
    .select("id, title, content_json")
    .eq("id", lessonId)
    .single<LessonContent>();

  if (error) throw error;
  return data;
}

/** Marks a lesson complete, bumps XP/coins, and recomputes level.
 * Level formula: level = floor(xp / 100) + 1 (kept intentionally simple —
 * matches the existing HTML platform's progression pacing). */
export async function completeLesson(studentId: string, lessonId: string, score: number) {
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("student_progress")
    .select("id, is_completed, attempts")
    .eq("student_id", studentId)
    .eq("lesson_id", lessonId)
    .single<{ id: string; is_completed: boolean; attempts: number }>();

  const alreadyCompleted = existing?.is_completed ?? false;

  if (existing) {
    await supabase
      .from("student_progress")
      .update({
        is_completed: true,
        score,
        attempts: (existing.attempts ?? 0) + 1,
        completed_at: new Date().toISOString(),
      } as never)
      .eq("id", existing.id);
  } else {
    await supabase.from("student_progress").insert({
      student_id: studentId,
      lesson_id: lessonId,
      is_completed: true,
      score,
      attempts: 1,
      completed_at: new Date().toISOString(),
    } as never);
  }

  // Only award XP/coins the first time a lesson is completed, so retries
  // (allowed for review) don't inflate progression.
  if (!alreadyCompleted) {
    const XP_PER_LESSON = 20;
    const COINS_PER_LESSON = 10;

    const { data: stats } = await supabase
      .from("student_stats")
      .select("xp, coins")
      .eq("student_id", studentId)
      .single<{ xp: number; coins: number }>();

    const newXp = (stats?.xp ?? 0) + XP_PER_LESSON;
    const newCoins = (stats?.coins ?? 0) + COINS_PER_LESSON;
    const newLevel = Math.floor(newXp / 100) + 1;

    await supabase
      .from("student_stats")
      .upsert({ student_id: studentId, xp: newXp, coins: newCoins, level: newLevel } as never);
  }
}

import { createClient } from "@/lib/supabase/server";

// Same note as admin-queries.ts / student-queries.ts: database.types.ts is a
// hand-written stub, so every query here pins its shape explicitly.

export interface TeacherStudentRow {
  id: string;
  fullName: string;
  completedLessons: number;
  averageScore: number | null;
}

export async function listMyStudents(teacherId: string): Promise<TeacherStudentRow[]> {
  const supabase = await createClient();

  const { data: links } = await supabase
    .from("student_teacher")
    .select("student_id")
    .eq("teacher_id", teacherId)
    .returns<{ student_id: string }[]>();

  const studentIds = (links ?? []).map((l) => l.student_id);
  if (studentIds.length === 0) return [];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", studentIds)
    .returns<{ id: string; full_name: string }[]>();

  const { data: progress } = await supabase
    .from("student_progress")
    .select("student_id, is_completed, score")
    .in("student_id", studentIds)
    .returns<{ student_id: string; is_completed: boolean; score: number | null }[]>();

  return (profiles ?? []).map((p) => {
    const rows = (progress ?? []).filter((r) => r.student_id === p.id);
    const completed = rows.filter((r) => r.is_completed);
    const scored = completed.filter((r) => r.score !== null);
    const averageScore =
      scored.length > 0 ? Math.round(scored.reduce((sum, r) => sum + (r.score ?? 0), 0) / scored.length) : null;

    return {
      id: p.id,
      fullName: p.full_name,
      completedLessons: completed.length,
      averageScore,
    };
  });
}

export interface TeacherAssignmentRow {
  id: string;
  title: string;
  dueAt: string | null;
  submissionCount: number;
}

export async function listMyAssignments(teacherId: string): Promise<TeacherAssignmentRow[]> {
  const supabase = await createClient();

  const { data: assignments } = await supabase
    .from("assignments")
    .select("id, title, due_at")
    .eq("teacher_id", teacherId)
    .order("due_at", { ascending: true })
    .returns<{ id: string; title: string; due_at: string | null }[]>();

  const assignmentIds = (assignments ?? []).map((a) => a.id);
  const { data: submissions } =
    assignmentIds.length > 0
      ? await supabase
          .from("submissions")
          .select("assignment_id")
          .in("assignment_id", assignmentIds)
          .returns<{ assignment_id: string }[]>()
      : { data: [] as { assignment_id: string }[] };

  return (assignments ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    dueAt: a.due_at,
    submissionCount: (submissions ?? []).filter((s) => s.assignment_id === a.id).length,
  }));
}

export async function createAssignment(input: {
  teacherId: string;
  title: string;
  dueAt: string | null;
  lessonId: string | null;
}): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assignments")
    .insert({
      teacher_id: input.teacherId,
      title: input.title,
      due_at: input.dueAt,
      lesson_id: input.lessonId,
    } as never)
    .select("id")
    .single<{ id: string }>();

  if (error) throw error;
  return data.id;
}

export interface SubmissionRow {
  id: string;
  studentName: string;
  submittedAt: string;
  grade: number | null;
  feedback: string | null;
}

export async function listSubmissionsForAssignment(assignmentId: string): Promise<SubmissionRow[]> {
  const supabase = await createClient();

  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, student_id, submitted_at, grade, feedback")
    .eq("assignment_id", assignmentId)
    .returns<{ id: string; student_id: string; submitted_at: string; grade: number | null; feedback: string | null }[]>();

  const studentIds = (submissions ?? []).map((s) => s.student_id);
  const { data: profiles } =
    studentIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", studentIds)
          .returns<{ id: string; full_name: string }[]>()
      : { data: [] as { id: string; full_name: string }[] };

  const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return (submissions ?? []).map((s) => ({
    id: s.id,
    studentName: nameMap.get(s.student_id) ?? "—",
    submittedAt: s.submitted_at,
    grade: s.grade,
    feedback: s.feedback,
  }));
}

export async function gradeSubmission(submissionId: string, grade: number, feedback: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("submissions")
    .update({ grade, feedback } as never)
    .eq("id", submissionId);
  if (error) throw error;
}

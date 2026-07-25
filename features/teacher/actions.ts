"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { createAssignment, gradeSubmission } from "@/lib/data/teacher-queries";
import { notify } from "@/lib/data/notification-queries";
import { createClient } from "@/lib/supabase/server";

export async function createAssignmentAction(input: { title: string; dueAt: string | null; lessonId: string | null }) {
  const session = await requireRole("teacher", "teaching_assistant");
  const id = await createAssignment({ teacherId: session.userId, ...input });
  revalidatePath("/teacher/assignments");
  return id;
}

export async function gradeSubmissionAction(submissionId: string, grade: number, feedback: string) {
  await requireRole("teacher", "teaching_assistant");
  await gradeSubmission(submissionId, grade, feedback);
  revalidatePath("/teacher/assignments");

  const supabase = await createClient();
  const { data: submission } = await supabase
    .from("submissions")
    .select("student_id")
    .eq("id", submissionId)
    .single<{ student_id: string }>();

  if (submission) {
    await notify(submission.student_id, "تم تصحيح واجبك", `درجتك: ${grade}${feedback ? ` — ${feedback}` : ""}`);
  }
}

"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { completeLesson, purchaseShopItem, getLessonContent } from "@/lib/data/student-queries";
import { notify } from "@/lib/data/notification-queries";
import { createClient } from "@/lib/supabase/server";

export async function completeLessonAction(lessonId: string, score: number) {
  const session = await requireRole("student");
  await completeLesson(session.userId, lessonId, score);
  revalidatePath("/dashboard");

  const lesson = await getLessonContent(lessonId);
  await notify(session.userId, "أحسنت! 🎉", `أكملت درس "${lesson.title}" بنتيجة ${score}%`);

  // Also notify any linked parents.
  const supabase = await createClient();
  const { data: parentLinks } = await supabase
    .from("student_parent")
    .select("parent_id")
    .eq("student_id", session.userId)
    .returns<{ parent_id: string }[]>();

  for (const link of parentLinks ?? []) {
    await notify(link.parent_id, "تقدم جديد لابنك", `أكمل درس "${lesson.title}" بنتيجة ${score}%`);
  }
}

export async function purchaseItemAction(itemId: string) {
  const session = await requireRole("student");
  const result = await purchaseShopItem(session.userId, itemId);
  revalidatePath("/shop");
  return result;
}

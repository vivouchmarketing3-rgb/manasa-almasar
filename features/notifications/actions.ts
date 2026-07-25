"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth/guards";
import { markNotificationRead, markAllNotificationsRead } from "@/lib/data/notification-queries";

export async function markReadAction(notificationId: string) {
  const session = await requireAuth();
  await markNotificationRead(notificationId, session.userId);
  revalidatePath("/", "layout");
}

export async function markAllReadAction() {
  const session = await requireAuth();
  await markAllNotificationsRead(session.userId);
  revalidatePath("/", "layout");
}

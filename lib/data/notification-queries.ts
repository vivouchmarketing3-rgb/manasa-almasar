import { createClient } from "@/lib/supabase/server";

// Same note as the other data-query files: database.types.ts is a
// hand-written stub, so queries here pin their shape explicitly.

export interface NotificationRow {
  id: string;
  title: string;
  body: string | null;
  isRead: boolean;
  createdAt: string;
}

export async function listMyNotifications(profileId: string, limit = 20): Promise<NotificationRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, title, body, is_read, created_at")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<{ id: string; title: string; body: string | null; is_read: boolean; created_at: string }[]>();

  if (error) throw error;
  return (data ?? []).map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    isRead: n.is_read,
    createdAt: n.created_at,
  }));
}

export async function getUnreadCount(profileId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profileId)
    .eq("is_read", false);
  return count ?? 0;
}

export async function markNotificationRead(notificationId: string, profileId: string) {
  const supabase = await createClient();
  // Filtering on profile_id here too, even though RLS already enforces
  // this — same defense-in-depth pattern as the parent child-ownership check.
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true } as never)
    .eq("id", notificationId)
    .eq("profile_id", profileId);
  if (error) throw error;
}

export async function markAllNotificationsRead(profileId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true } as never)
    .eq("profile_id", profileId)
    .eq("is_read", false);
  if (error) throw error;
}

/** Fire-and-forget: creates an in-app notification for a profile. Called
 * from other feature actions (lesson completion, assignment graded, etc.)
 * — never called directly from a client component. */
export async function notify(profileId: string, title: string, body?: string) {
  const supabase = await createClient();
  await supabase.from("notifications").insert({
    profile_id: profileId,
    channel: "in_app",
    title,
    body: body ?? null,
  } as never);
}

import { listMyNotifications, getUnreadCount } from "@/lib/data/notification-queries";
import { NotificationBell } from "./NotificationBell";

export async function NotificationBellServer({ profileId }: { profileId: string }) {
  const [notifications, unreadCount] = await Promise.all([
    listMyNotifications(profileId),
    getUnreadCount(profileId),
  ]);

  return <NotificationBell notifications={notifications} unreadCount={unreadCount} />;
}

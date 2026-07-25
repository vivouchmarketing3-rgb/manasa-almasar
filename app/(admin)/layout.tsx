import { requireRole } from "@/lib/auth/guards";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { NotificationBellServer } from "@/components/notifications/NotificationBellServer";

const ADMIN_ROLES = [
  "super_admin", "school_admin", "content_manager",
  "content_reviewer", "sales", "support", "finance",
] as const;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(...ADMIN_ROLES);

  return (
    <div className="flex min-h-screen bg-brand-blue-pale">
      <aside className="hidden w-64 shrink-0 border-l border-brand-blue-light bg-white md:block">
        <AdminSidebar role={session.role} />
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex justify-end border-b border-brand-blue-light bg-white px-4 py-2">
          <NotificationBellServer profileId={session.userId} />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

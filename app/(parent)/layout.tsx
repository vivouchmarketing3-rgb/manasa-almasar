import { requireRole } from "@/lib/auth/guards";
import { ParentSidebar } from "@/components/parent/ParentSidebar";
import { NotificationBellServer } from "@/components/notifications/NotificationBellServer";

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("parent");

  return (
    <div className="flex min-h-screen bg-brand-blue-pale">
      <aside className="hidden w-64 shrink-0 border-l border-brand-blue-light bg-white md:block">
        <ParentSidebar />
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

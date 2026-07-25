import { requireRole } from "@/lib/auth/guards";
import { TeacherSidebar } from "@/components/teacher/TeacherSidebar";
import { NotificationBellServer } from "@/components/notifications/NotificationBellServer";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("teacher", "teaching_assistant");

  return (
    <div className="flex min-h-screen bg-brand-blue-pale">
      <aside className="hidden w-64 shrink-0 border-l border-brand-blue-light bg-white md:block">
        <TeacherSidebar />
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

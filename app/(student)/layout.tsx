import { requireRole } from "@/lib/auth/guards";
import { getStudentStats } from "@/lib/data/student-queries";
import { StudentTopbar } from "@/components/student/StudentTopbar";
import { AiTutorWidget } from "@/components/student/AiTutorWidget";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("student");
  const stats = await getStudentStats(session.userId);

  return (
    <div className="flex min-h-screen flex-col bg-brand-blue-pale">
      <StudentTopbar stats={stats} profileId={session.userId} />
      <main className="flex-1 p-4 md:p-6">{children}</main>
      <AiTutorWidget />
    </div>
  );
}

import { requireRole } from "@/lib/auth/guards";
import { listMyStudents } from "@/lib/data/teacher-queries";
import { StudentsTable } from "@/components/teacher/StudentsTable";

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage() {
  const session = await requireRole("teacher", "teaching_assistant");
  const students = await listMyStudents(session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">طلابي</h1>
      <StudentsTable students={students} />
    </div>
  );
}

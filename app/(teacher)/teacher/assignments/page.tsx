import { requireRole } from "@/lib/auth/guards";
import { listMyAssignments } from "@/lib/data/teacher-queries";
import { AssignmentForm } from "@/components/teacher/AssignmentForm";
import { AssignmentsTable } from "@/components/teacher/AssignmentsTable";

export const dynamic = "force-dynamic";

export default async function TeacherAssignmentsPage() {
  const session = await requireRole("teacher", "teaching_assistant");
  const assignments = await listMyAssignments(session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">الواجبات</h1>
      <AssignmentForm />
      <AssignmentsTable assignments={assignments} />
    </div>
  );
}

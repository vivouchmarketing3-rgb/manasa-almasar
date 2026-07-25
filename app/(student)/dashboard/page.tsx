import { listGradeSubjects } from "@/lib/data/student-queries";
import { SubjectGrid } from "@/components/student/SubjectGrid";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const options = await listGradeSubjects();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-brand-navy" dir="rtl">
        اختر المادة
      </h1>
      <SubjectGrid options={options} />
    </div>
  );
}

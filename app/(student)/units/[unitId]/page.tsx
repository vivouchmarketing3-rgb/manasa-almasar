import { requireRole } from "@/lib/auth/guards";
import { listLessonsForStudent } from "@/lib/data/student-queries";
import { LessonList } from "@/components/student/LessonList";

export const dynamic = "force-dynamic";

export default async function UnitLessonsPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  const session = await requireRole("student");
  const lessons = await listLessonsForStudent(unitId, session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-brand-navy">الدروس</h1>
      <LessonList unitId={unitId} lessons={lessons} />
    </div>
  );
}

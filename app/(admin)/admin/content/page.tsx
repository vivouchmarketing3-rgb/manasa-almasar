import { requireRole } from "@/lib/auth/guards";
import { listLessons, listUnitsForPicker } from "@/lib/data/admin-queries";
import { LessonsTable } from "@/components/admin/LessonsTable";
import { LessonForm } from "@/components/admin/LessonForm";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireRole("super_admin", "content_manager", "content_reviewer");
  const [lessons, units] = await Promise.all([listLessons(), listUnitsForPicker()]);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">المحتوى والدروس</h1>
      <LessonForm units={units} />
      <LessonsTable lessons={lessons} />
    </div>
  );
}

import { listSubmissionsForAssignment } from "@/lib/data/teacher-queries";
import { SubmissionsTable } from "@/components/teacher/SubmissionsTable";

export const dynamic = "force-dynamic";

export default async function AssignmentSubmissionsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const submissions = await listSubmissionsForAssignment(id);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">التسليمات</h1>
      <SubmissionsTable submissions={submissions} />
    </div>
  );
}

import { requireRole } from "@/lib/auth/guards";
import { listStudentBadges } from "@/lib/data/student-queries";
import { BadgeGrid } from "@/components/student/BadgeGrid";

export const dynamic = "force-dynamic";

export default async function BadgesPage() {
  const session = await requireRole("student");
  const badges = await listStudentBadges(session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-brand-navy">أوسمتي</h1>
      <BadgeGrid badges={badges} />
    </div>
  );
}

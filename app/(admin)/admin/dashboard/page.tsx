import { requireRole } from "@/lib/auth/guards";
import { getAdminOverviewStats } from "@/lib/data/admin-queries";
import { StatsCard } from "@/components/admin/StatsCard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireRole(
    "super_admin", "school_admin", "content_manager",
    "content_reviewer", "sales", "support", "finance"
  );

  // super_admin sees the whole platform; school_admin sees only their own
  // school's people (content stats stay global — see the note in
  // getAdminOverviewStats).
  const tenantId = session.role === "school_admin" ? session.tenantId : null;
  const stats = await getAdminOverviewStats(tenantId);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">نظرة عامة</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="عدد الطلاب" value={stats.totalStudents} />
        <StatsCard label="عدد المعلمين" value={stats.totalTeachers} />
        <StatsCard label="إجمالي الدروس" value={stats.totalLessons} />
        <StatsCard label="الدروس المنشورة" value={stats.publishedLessons} />
      </div>
    </div>
  );
}

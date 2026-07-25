import type { ChildProgressSummary, ChildRecentActivity } from "@/lib/data/parent-queries";
import { StatsCard } from "@/components/admin/StatsCard";

export function ChildProgressPanel({
  summary,
  activity,
}: {
  summary: ChildProgressSummary;
  activity: ChildRecentActivity[];
}) {
  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatsCard label="المستوى" value={summary.level} />
        <StatsCard label="نقاط الخبرة" value={summary.xp} />
        <StatsCard label="الدروس المكتملة" value={summary.completedLessons} />
        <StatsCard label="متوسط الدرجات" value={summary.averageScore ?? 0} />
      </div>

      <div className="rounded-xl2 bg-white p-5 shadow-sm">
        <h3 className="mb-3 font-bold text-brand-navy">آخر نشاط</h3>
        <ul className="flex flex-col gap-2">
          {activity.map((item, i) => (
            <li key={i} className="flex items-center justify-between border-b border-brand-blue-lighter py-2 last:border-0">
              <span className="text-brand-navy">{item.lessonTitle}</span>
              <span className="text-sm text-brand-navy/60">
                {item.score !== null ? `${item.score}%` : "—"} ·{" "}
                {item.completedAt ? new Date(item.completedAt).toLocaleDateString("ar-EG") : ""}
              </span>
            </li>
          ))}
          {activity.length === 0 && (
            <li className="py-4 text-center text-brand-navy/50">لسه معملش أي درس</li>
          )}
        </ul>
      </div>
    </div>
  );
}

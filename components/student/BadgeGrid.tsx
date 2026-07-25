import type { StudentBadge } from "@/lib/data/student-queries";

export function BadgeGrid({ badges }: { badges: StudentBadge[] }) {
  return (
    <div dir="rtl" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {badges.map((badge) => (
        <div key={badge.id} className="flex flex-col items-center gap-2 rounded-xl2 bg-white p-4 text-center shadow-sm">
          <span className="text-3xl">🏅</span>
          <span className="font-medium text-brand-navy">{badge.name}</span>
          {badge.description && <span className="text-xs text-brand-navy/60">{badge.description}</span>}
        </div>
      ))}
      {badges.length === 0 && (
        <p className="col-span-full rounded-xl2 bg-white p-6 text-center text-brand-navy/50 shadow-sm">
          لسه معندكش أوسمة — كمّل دروس عشان تكسب أول وسام!
        </p>
      )}
    </div>
  );
}

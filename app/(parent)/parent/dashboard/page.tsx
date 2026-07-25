import { requireRole } from "@/lib/auth/guards";
import { listMyChildren } from "@/lib/data/parent-queries";
import { ChildCard } from "@/components/parent/ChildCard";

export const dynamic = "force-dynamic";

export default async function ParentDashboardPage() {
  const session = await requireRole("parent");
  const children = await listMyChildren(session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-brand-navy">أبنائي</h1>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {children.map((child) => (
          <ChildCard key={child.id} child={child} />
        ))}
        {children.length === 0 && (
          <p className="rounded-xl2 bg-white p-6 text-center text-brand-navy/50 shadow-sm">
            لا يوجد أبناء مرتبطين بحسابك بعد
          </p>
        )}
      </div>
    </div>
  );
}

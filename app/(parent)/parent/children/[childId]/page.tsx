import { requireRole } from "@/lib/auth/guards";
import { listMyChildren, getChildProgressSummary, getChildRecentActivity } from "@/lib/data/parent-queries";
import { ChildProgressPanel } from "@/components/parent/ChildProgressPanel";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ChildProgressPage({
  params,
}: {
  params: Promise<{ childId: string }>;
}) {
  const { childId } = await params;
  const session = await requireRole("parent");

  // Defense in depth: even though RLS already scopes this at the DB level,
  // confirm the requested child actually belongs to this parent before
  // rendering anything about them.
  const children = await listMyChildren(session.userId);
  const child = children.find((c) => c.id === childId);
  if (!child) redirect("/parent/dashboard");

  const [summary, activity] = await Promise.all([
    getChildProgressSummary(childId),
    getChildRecentActivity(childId),
  ]);

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-brand-navy">تقدم {child.fullName}</h1>
      <ChildProgressPanel summary={summary} activity={activity} />
    </div>
  );
}

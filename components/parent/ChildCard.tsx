import Link from "next/link";
import type { ParentChildRow } from "@/lib/data/parent-queries";

export function ChildCard({ child }: { child: ParentChildRow }) {
  return (
    <Link
      href={`/parent/children/${child.id}`}
      dir="rtl"
      className="flex items-center justify-between rounded-xl2 bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <span className="font-medium text-brand-navy">{child.fullName}</span>
      <span className="text-sm text-brand-blue">عرض التقدم ←</span>
    </Link>
  );
}

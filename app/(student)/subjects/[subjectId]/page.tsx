import Link from "next/link";
import { listUnitsForGradeSubject } from "@/lib/data/student-queries";

export const dynamic = "force-dynamic";

export default async function SubjectUnitsPage({
  params,
  searchParams,
}: {
  params: Promise<{ subjectId: string }>;
  searchParams: Promise<{ grade?: string }>;
}) {
  const { subjectId } = await params;
  const { grade } = await searchParams;

  if (!grade) {
    return <p dir="rtl">تعذر تحديد الصف الدراسي.</p>;
  }

  const units = await listUnitsForGradeSubject(grade, subjectId);

  return (
    <div dir="rtl" className="flex flex-col gap-3">
      <h1 className="text-2xl font-bold text-brand-navy">الوحدات</h1>
      <ul className="flex flex-col gap-2">
        {units.map((unit) => (
          <li key={unit.id}>
            <Link
              href={`/units/${unit.id}`}
              className="block rounded-xl2 bg-white p-4 font-medium text-brand-navy shadow-sm hover:shadow-md"
            >
              {unit.name}
            </Link>
          </li>
        ))}
        {units.length === 0 && (
          <li className="rounded-xl2 bg-white p-6 text-center text-brand-navy/50 shadow-sm">
            لا توجد وحدات لهذه المادة بعد
          </li>
        )}
      </ul>
    </div>
  );
}

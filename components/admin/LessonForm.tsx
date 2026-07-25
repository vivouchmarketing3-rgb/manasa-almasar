"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createLessonAction } from "@/features/admin/actions";
import type { UnitOption } from "@/lib/data/admin-queries";

export function LessonForm({ units }: { units: UnitOption[] }) {
  const router = useRouter();
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [orderIndex, setOrderIndex] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!unitId || !title.trim()) {
      setError("اختار الوحدة واكتب عنوان الدرس");
      return;
    }

    setIsSubmitting(true);
    try {
      await createLessonAction({ unitId, title: title.trim(), orderIndex });
      setTitle("");
      router.refresh();
    } catch {
      setError("تعذر إنشاء الدرس");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl2 bg-white p-5 shadow-sm" dir="rtl">
      <h3 className="font-bold text-brand-navy">إضافة درس جديد</h3>

      <label className="flex flex-col gap-1 text-sm">
        الوحدة
        <select
          value={unitId}
          onChange={(e) => setUnitId(e.target.value)}
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        >
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.grade_name} — {unit.subject_name} — {unit.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        عنوان الدرس
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        الترتيب داخل الوحدة
        <input
          type="number"
          min={1}
          value={orderIndex}
          onChange={(e) => setOrderIndex(Number(e.target.value))}
          className="w-24 rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>

      {error && <p className="text-sm text-brand-red">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "جارٍ الإنشاء..." : "إنشاء الدرس (مسودة)"}
      </button>
    </form>
  );
}

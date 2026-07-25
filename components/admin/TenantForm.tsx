"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTenantAction } from "@/features/admin/actions";

export function TenantForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [type, setType] = useState<"school" | "educational_center">("school");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("اكتب اسم المدرسة");
      return;
    }

    setIsSubmitting(true);
    try {
      await createTenantAction({ name: name.trim(), type });
      setName("");
      router.refresh();
    } catch {
      setError("تعذر إنشاء المدرسة");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl2 bg-white p-5 shadow-sm" dir="rtl">
      <h3 className="font-bold text-brand-navy">إضافة مدرسة / مركز تعليمي</h3>

      <label className="flex flex-col gap-1 text-sm">
        الاسم
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        النوع
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "school" | "educational_center")}
          className="w-48 rounded-lg border border-brand-blue-light px-3 py-2"
        >
          <option value="school">مدرسة</option>
          <option value="educational_center">مركز تعليمي</option>
        </select>
      </label>

      {error && <p className="text-sm text-brand-red">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "جارٍ الإنشاء..." : "إنشاء"}
      </button>
    </form>
  );
}

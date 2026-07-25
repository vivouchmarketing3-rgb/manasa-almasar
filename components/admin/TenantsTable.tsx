"use client";

import { useState, useTransition } from "react";
import { setTenantActiveAction } from "@/features/admin/actions";
import type { TenantRow } from "@/lib/data/tenant-queries";

const TYPE_LABELS: Record<string, string> = {
  school: "مدرسة",
  educational_center: "مركز تعليمي",
  individual: "فردي",
};

export function TenantsTable({ tenants }: { tenants: TenantRow[] }) {
  const [rows, setRows] = useState(tenants);
  const [isPending, startTransition] = useTransition();

  function toggleActive(id: string, current: boolean) {
    setRows((prev) => prev.map((t) => (t.id === id ? { ...t, isActive: !current } : t)));
    startTransition(async () => {
      await setTenantActiveAction(id, !current);
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl2 bg-white shadow-sm" dir="rtl">
      <table className="w-full text-right text-sm">
        <thead className="border-b border-brand-blue-light text-brand-navy/60">
          <tr>
            <th className="p-3">الاسم</th>
            <th className="p-3">النوع</th>
            <th className="p-3">المعرّف (slug)</th>
            <th className="p-3">الحالة</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id} className="border-b border-brand-blue-lighter last:border-0">
              <td className="p-3 font-medium text-brand-navy">{t.name}</td>
              <td className="p-3 text-brand-navy/70">{TYPE_LABELS[t.type] ?? t.type}</td>
              <td className="p-3 text-brand-navy/50">{t.slug}</td>
              <td className="p-3">
                <span
                  className={
                    t.isActive
                      ? "rounded-full bg-brand-teal/10 px-2 py-1 text-xs text-brand-teal"
                      : "rounded-full bg-brand-red/10 px-2 py-1 text-xs text-brand-red"
                  }
                >
                  {t.isActive ? "نشطة" : "موقوفة"}
                </span>
              </td>
              <td className="p-3">
                <button
                  disabled={isPending}
                  onClick={() => toggleActive(t.id, t.isActive)}
                  className="text-xs text-brand-blue underline disabled:opacity-50"
                >
                  {t.isActive ? "إيقاف" : "تفعيل"}
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="p-6 text-center text-brand-navy/50">
                لا توجد مدارس بعد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { setUserActive, assignUserToTenant } from "@/features/admin/actions";
import type { AdminUserRow } from "@/lib/data/admin-queries";
import type { TenantRow } from "@/lib/data/tenant-queries";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "مدير عام",
  school_admin: "مدير مدرسة",
  content_manager: "مدير محتوى",
  content_reviewer: "مراجع محتوى",
  teacher: "معلم",
  teaching_assistant: "معاون معلم",
  parent: "ولي أمر",
  student: "طالب",
  sales: "مبيعات",
  support: "دعم فني",
  finance: "مالية",
};

export function UsersTable({
  users,
  tenants = [],
  canReassignTenant = false,
}: {
  users: AdminUserRow[];
  tenants?: TenantRow[];
  canReassignTenant?: boolean;
}) {
  const [rows, setRows] = useState(users);
  const [isPending, startTransition] = useTransition();

  function toggleActive(userId: string, current: boolean) {
    setRows((prev) => prev.map((r) => (r.id === userId ? { ...r, is_active: !current } : r)));
    startTransition(async () => {
      await setUserActive(userId, !current);
    });
  }

  function changeTenant(userId: string, tenantId: string) {
    setRows((prev) => prev.map((r) => (r.id === userId ? { ...r, tenant_id: tenantId || null } : r)));
    startTransition(async () => {
      await assignUserToTenant(userId, tenantId || null);
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl2 bg-white shadow-sm" dir="rtl">
      <table className="w-full text-right text-sm">
        <thead className="border-b border-brand-blue-light text-brand-navy/60">
          <tr>
            <th className="p-3">الاسم</th>
            <th className="p-3">الدور</th>
            {canReassignTenant && <th className="p-3">المدرسة</th>}
            <th className="p-3">الحالة</th>
            <th className="p-3">تاريخ الانضمام</th>
            <th className="p-3"></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((user) => (
            <tr key={user.id} className="border-b border-brand-blue-lighter last:border-0">
              <td className="p-3 font-medium text-brand-navy">{user.full_name}</td>
              <td className="p-3 text-brand-navy/70">{ROLE_LABELS[user.role] ?? user.role}</td>
              {canReassignTenant && (
                <td className="p-3">
                  <select
                    value={user.tenant_id ?? ""}
                    onChange={(e) => changeTenant(user.id, e.target.value)}
                    className="rounded-lg border border-brand-blue-light px-2 py-1 text-xs"
                  >
                    <option value="">بدون مدرسة</option>
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </td>
              )}
              <td className="p-3">
                <span
                  className={
                    user.is_active
                      ? "rounded-full bg-brand-teal/10 px-2 py-1 text-xs text-brand-teal"
                      : "rounded-full bg-brand-red/10 px-2 py-1 text-xs text-brand-red"
                  }
                >
                  {user.is_active ? "نشط" : "موقوف"}
                </span>
              </td>
              <td className="p-3 text-brand-navy/60">
                {new Date(user.created_at).toLocaleDateString("ar-EG")}
              </td>
              <td className="p-3">
                <button
                  disabled={isPending}
                  onClick={() => toggleActive(user.id, user.is_active)}
                  className="text-xs text-brand-blue underline disabled:opacity-50"
                >
                  {user.is_active ? "إيقاف" : "تفعيل"}
                </button>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={canReassignTenant ? 6 : 5} className="p-6 text-center text-brand-navy/50">
                لا يوجد مستخدمون
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

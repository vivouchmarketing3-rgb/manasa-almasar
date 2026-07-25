import { PLAN_LABELS } from "@/lib/data/subscription-plans";
import type { AdminSubscriptionRow } from "@/lib/data/subscription-queries";

export function SubscriptionsTable({ subscriptions }: { subscriptions: AdminSubscriptionRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl2 bg-white shadow-sm" dir="rtl">
      <table className="w-full text-right text-sm">
        <thead className="border-b border-brand-blue-light text-brand-navy/60">
          <tr>
            <th className="p-3">المشترك</th>
            <th className="p-3">الخطة</th>
            <th className="p-3">الحالة</th>
            <th className="p-3">تاريخ الإنشاء</th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((s) => (
            <tr key={s.id} className="border-b border-brand-blue-lighter last:border-0">
              <td className="p-3 font-medium text-brand-navy">{s.ownerName}</td>
              <td className="p-3 text-brand-navy/70">{PLAN_LABELS[s.plan] ?? s.plan}</td>
              <td className="p-3 text-brand-navy/70">{s.status}</td>
              <td className="p-3 text-brand-navy/60">{new Date(s.createdAt).toLocaleDateString("ar-EG")}</td>
            </tr>
          ))}
          {subscriptions.length === 0 && (
            <tr>
              <td colSpan={4} className="p-6 text-center text-brand-navy/50">
                لا توجد اشتراكات بعد
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

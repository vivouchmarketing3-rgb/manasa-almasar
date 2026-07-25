import { PLAN_LABELS } from "@/lib/data/subscription-plans";
import type { SubscriptionRow } from "@/lib/data/subscription-queries";

const STATUS_LABELS: Record<string, string> = {
  trialing: "قيد التفعيل (بانتظار الدفع)",
  active: "نشط",
  past_due: "متأخر السداد",
  canceled: "ملغي",
  expired: "منتهي",
};

export function CurrentPlanBanner({ subscription }: { subscription: SubscriptionRow | null }) {
  if (!subscription) {
    return (
      <div dir="rtl" className="rounded-xl2 bg-brand-blue-lighter p-4 text-brand-navy">
        أنت حاليًا على الخطة المجانية.
      </div>
    );
  }

  return (
    <div dir="rtl" className="rounded-xl2 bg-brand-blue-lighter p-4 text-brand-navy">
      خطتك الحالية: <strong>{PLAN_LABELS[subscription.plan] ?? subscription.plan}</strong> —{" "}
      {STATUS_LABELS[subscription.status] ?? subscription.status}
      {subscription.currentPeriodEnd && (
        <> — ساري حتى {new Date(subscription.currentPeriodEnd).toLocaleDateString("ar-EG")}</>
      )}
    </div>
  );
}

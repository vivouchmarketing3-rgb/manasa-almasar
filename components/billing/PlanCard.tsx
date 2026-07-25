"use client";

import { useState, useTransition } from "react";
import { startCheckoutAction } from "@/features/subscriptions/actions";
import { PLAN_LABELS, PLAN_PRICES_SAR } from "@/lib/data/subscription-plans";

export function PlanCard({
  plan,
  isCurrent,
}: {
  plan: "monthly" | "yearly" | "family";
  isCurrent: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function handleSubscribe() {
    startTransition(async () => {
      const result = await startCheckoutAction(plan);
      setMessage(`تم إنشاء طلب اشتراك بقيمة ${result.amount} ر.س — في انتظار الدفع`);
    });
  }

  return (
    <div dir="rtl" className="flex flex-col gap-3 rounded-xl2 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-brand-navy">{PLAN_LABELS[plan]}</h3>
      <p className="text-3xl font-bold text-brand-blue">
        {PLAN_PRICES_SAR[plan]} <span className="text-sm text-brand-navy/60">ر.س</span>
      </p>
      <button
        onClick={handleSubscribe}
        disabled={isPending || isCurrent}
        className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isCurrent ? "خطتك الحالية" : isPending ? "جارٍ..." : "اشترك"}
      </button>
      {message && <p className="text-xs text-brand-teal">{message}</p>}
    </div>
  );
}

import Link from "next/link";
import { requireAuth } from "@/lib/auth/guards";
import { getMySubscription } from "@/lib/data/subscription-queries";
import { CurrentPlanBanner } from "@/components/billing/CurrentPlanBanner";
import { PlanCard } from "@/components/billing/PlanCard";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const session = await requireAuth();
  const subscription = await getMySubscription(session.userId);

  return (
    <div dir="rtl" className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <Link href="/dashboard" className="text-sm text-brand-blue">
        ← رجوع
      </Link>
      <h1 className="text-2xl font-bold text-brand-navy">الاشتراك والفواتير</h1>
      <CurrentPlanBanner subscription={subscription} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <PlanCard plan="monthly" isCurrent={subscription?.plan === "monthly"} />
        <PlanCard plan="yearly" isCurrent={subscription?.plan === "yearly"} />
        <PlanCard plan="family" isCurrent={subscription?.plan === "family"} />
      </div>

      <p className="text-xs text-brand-navy/50">
        الدفع الفعلي لسه مش متفعّل — الضغط على &quot;اشترك&quot; بينشئ طلب اشتراك في انتظار ربط بوابة دفع حقيقية.
      </p>
    </div>
  );
}

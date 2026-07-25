import { requireRole } from "@/lib/auth/guards";
import { listAllSubscriptions } from "@/lib/data/subscription-queries";
import { SubscriptionsTable } from "@/components/admin/SubscriptionsTable";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  await requireRole("super_admin", "finance");
  const subscriptions = await listAllSubscriptions();

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">الاشتراكات</h1>
      <SubscriptionsTable subscriptions={subscriptions} />
    </div>
  );
}

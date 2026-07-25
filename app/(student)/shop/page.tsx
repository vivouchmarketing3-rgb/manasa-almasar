import { requireRole } from "@/lib/auth/guards";
import { listShopItems } from "@/lib/data/student-queries";
import { ShopGrid } from "@/components/student/ShopGrid";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const session = await requireRole("student");
  const items = await listShopItems(session.userId);

  return (
    <div dir="rtl" className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-brand-navy">المتجر</h1>
      <ShopGrid items={items} />
    </div>
  );
}

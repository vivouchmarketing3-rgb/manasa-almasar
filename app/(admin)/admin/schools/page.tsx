import { requireRole } from "@/lib/auth/guards";
import { listTenants } from "@/lib/data/tenant-queries";
import { TenantForm } from "@/components/admin/TenantForm";
import { TenantsTable } from "@/components/admin/TenantsTable";

export const dynamic = "force-dynamic";

export default async function AdminSchoolsPage() {
  await requireRole("super_admin");
  const tenants = await listTenants();

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">المدارس والمراكز التعليمية</h1>
      <TenantForm />
      <TenantsTable tenants={tenants} />
    </div>
  );
}

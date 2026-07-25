import { requireRole } from "@/lib/auth/guards";
import { listUsers } from "@/lib/data/admin-queries";
import { listTenants } from "@/lib/data/tenant-queries";
import { UsersTable } from "@/components/admin/UsersTable";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await requireRole("super_admin", "school_admin");

  // school_admin only ever sees/manages their own school's users;
  // super_admin sees everyone and can move people between schools.
  const tenantId = session.role === "school_admin" ? (session.tenantId ?? undefined) : undefined;
  const [users, tenants] = await Promise.all([
    listUsers({ tenantId }),
    session.role === "super_admin" ? listTenants() : Promise.resolve([]),
  ]);

  return (
    <div dir="rtl" className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-brand-navy">المستخدمون</h1>
      <UsersTable users={users} tenants={tenants} canReassignTenant={session.role === "super_admin"} />
    </div>
  );
}

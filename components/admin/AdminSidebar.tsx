import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import type { AppRole } from "@/lib/auth/roles";

const NAV_ITEMS: { href: string; label: string; roles?: AppRole[] }[] = [
  { href: "/admin/dashboard", label: "نظرة عامة" },
  { href: "/admin/schools", label: "المدارس", roles: ["super_admin"] },
  { href: "/admin/users", label: "المستخدمون", roles: ["super_admin", "school_admin"] },
  { href: "/admin/content", label: "المحتوى والدروس" },
  { href: "/admin/subscriptions", label: "الاشتراكات", roles: ["super_admin", "finance"] },
];

export function AdminSidebar({ role }: { role: AppRole }) {
  const visibleItems = NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role));

  return (
    <div className="flex h-full flex-col justify-between p-4" dir="rtl">
      <div>
        <h2 className="mb-6 px-2 text-lg font-bold text-brand-navy">منصة المسار</h2>
        <nav className="flex flex-col gap-1">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm text-brand-navy/80 hover:bg-brand-blue-lighter hover:text-brand-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <LogoutButton className="px-3 py-2 text-right text-sm text-brand-red" />
    </div>
  );
}

import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";

export function ParentSidebar() {
  return (
    <div className="flex h-full flex-col justify-between p-4" dir="rtl">
      <div>
        <h2 className="mb-6 px-2 text-lg font-bold text-brand-navy">لوحة ولي الأمر</h2>
        <nav className="flex flex-col gap-1">
          <Link
            href="/parent/dashboard"
            className="rounded-lg px-3 py-2 text-sm text-brand-navy/80 hover:bg-brand-blue-lighter hover:text-brand-navy"
          >
            أبنائي
          </Link>
        </nav>
      </div>
      <LogoutButton className="px-3 py-2 text-right text-sm text-brand-red" />
    </div>
  );
}

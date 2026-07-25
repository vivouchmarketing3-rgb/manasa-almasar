"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetPassword } from "@/features/auth/actions";
import { resetPasswordSchema } from "@/features/auth/schemas";

export function ResetPasswordForm() {
  const router = useRouter();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = resetPasswordSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    const result = await resetPassword(form);
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push("/login");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      <h1 className="text-xl font-bold text-brand-navy">تعيين كلمة مرور جديدة</h1>
      <label className="flex flex-col gap-1 text-sm">
        كلمة المرور الجديدة
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          required
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        تأكيد كلمة المرور
        <input
          type="password"
          value={form.confirmPassword}
          onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
          required
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>
      {error && <p className="text-sm text-brand-red">{error}</p>}
      <button type="submit" className="rounded-lg bg-brand-blue py-2 font-semibold text-white">
        حفظ كلمة المرور
      </button>
    </form>
  );
}

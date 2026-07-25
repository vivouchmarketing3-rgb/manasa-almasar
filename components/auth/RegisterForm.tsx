"use client";

import { useState } from "react";
import { signUp } from "@/features/auth/actions";
import { signUpSchema } from "@/features/auth/schemas";
import { EmailVerificationScreen } from "./EmailVerificationScreen";

export function RegisterForm() {
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = signUpSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    const result = await signUp(form);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error);
      return;
    }
    setDone(true);
  }

  if (done) return <EmailVerificationScreen email={form.email} />;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      <h1 className="text-xl font-bold text-brand-navy">إنشاء حساب</h1>
      {(["fullName", "email", "password", "confirmPassword"] as const).map((field) => (
        <label key={field} className="flex flex-col gap-1 text-sm">
          {{
            fullName: "الاسم الكامل",
            email: "البريد الإلكتروني",
            password: "كلمة المرور",
            confirmPassword: "تأكيد كلمة المرور",
          }[field]}
          <input
            type={field.toLowerCase().includes("password") ? "password" : field === "email" ? "email" : "text"}
            value={form[field]}
            onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
            required
            className="rounded-lg border border-brand-blue-light px-3 py-2"
          />
        </label>
      ))}
      {error && <p className="text-sm text-brand-red">{error}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-brand-blue py-2 font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
      </button>
    </form>
  );
}

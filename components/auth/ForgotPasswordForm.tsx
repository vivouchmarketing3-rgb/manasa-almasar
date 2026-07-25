"use client";

import { useState } from "react";
import { forgotPassword } from "@/features/auth/actions";
import { forgotPasswordSchema } from "@/features/auth/schemas";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    await forgotPassword({ email });
    setSent(true);
  }

  if (sent) {
    return (
      <p className="text-center text-sm text-brand-navy/70" dir="rtl">
        لو البريد ده مسجل عندنا، هيوصلك رابط لإعادة تعيين كلمة المرور.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      <h1 className="text-xl font-bold text-brand-navy">نسيت كلمة المرور؟</h1>
      <label className="flex flex-col gap-1 text-sm">
        البريد الإلكتروني
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>
      {error && <p className="text-sm text-brand-red">{error}</p>}
      <button type="submit" className="rounded-lg bg-brand-blue py-2 font-semibold text-white">
        إرسال رابط إعادة التعيين
      </button>
    </form>
  );
}

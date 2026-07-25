"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { verifyOtp } from "@/features/auth/actions";
import { verifyOtpSchema } from "@/features/auth/schemas";

export function OtpForm({ email }: { email: string }) {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = verifyOtpSchema.safeParse({ email, token });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    const result = await verifyOtp({ email, token });
    if (!result.success) {
      setError(result.error);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      <h1 className="text-xl font-bold text-brand-navy">أدخل كود التحقق</h1>
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={token}
        onChange={(e) => setToken(e.target.value)}
        className="rounded-lg border border-brand-blue-light px-3 py-2 text-center text-2xl tracking-widest"
      />
      {error && <p className="text-sm text-brand-red">{error}</p>}
      <button type="submit" className="rounded-lg bg-brand-blue py-2 font-semibold text-white">
        تأكيد
      </button>
    </form>
  );
}

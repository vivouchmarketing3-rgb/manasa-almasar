"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth/auth-service";
import { signInSchema } from "@/features/auth/schemas";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = signInSchema.safeParse({ email, password, rememberMe });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    const { error: authError } = await authService.signInWithPassword(email, password, rememberMe);
    setIsSubmitting(false);

    if (authError) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      <h1 className="text-xl font-bold text-brand-navy">تسجيل الدخول</h1>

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

      <label className="flex flex-col gap-1 text-sm">
        كلمة المرور
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="rounded-lg border border-brand-blue-light px-3 py-2"
        />
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
        />
        تذكرني
      </label>

      {error && <p className="text-sm text-brand-red">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-brand-blue py-2 font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "جارٍ الدخول..." : "دخول"}
      </button>

      <div className="flex justify-between text-sm text-brand-blue">
        <a href="/register">إنشاء حساب جديد</a>
        <a href="/forgot-password">نسيت كلمة المرور؟</a>
      </div>
    </form>
  );
}

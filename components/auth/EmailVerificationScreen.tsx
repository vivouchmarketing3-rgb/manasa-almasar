"use client";

import { useState } from "react";
import { resendVerification } from "@/features/auth/actions";

export function EmailVerificationScreen({ email }: { email: string }) {
  const [sent, setSent] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3 text-center" dir="rtl">
      <h2 className="text-lg font-bold text-brand-navy">تأكيد البريد الإلكتروني</h2>
      <p className="text-sm text-brand-navy/70">
        بعتنالك رابط تأكيد على <strong>{email}</strong>. افتح بريدك الإلكتروني واضغط على الرابط.
      </p>
      <button
        onClick={async () => {
          await resendVerification(email);
          setSent(true);
        }}
        className="text-sm text-brand-blue underline"
      >
        {sent ? "تم إعادة الإرسال" : "إعادة إرسال الرابط"}
      </button>
    </div>
  );
}

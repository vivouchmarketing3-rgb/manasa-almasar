export function AccessDeniedScreen({ reason }: { reason?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center" dir="rtl">
      <h1 className="text-2xl font-bold text-brand-red">تم رفض الوصول</h1>
      <p className="text-brand-navy/70">{reason ?? "الجلسة انتهت أو غير صالحة."}</p>
      <a href="/login" className="text-brand-blue underline">
        تسجيل الدخول من جديد
      </a>
    </div>
  );
}

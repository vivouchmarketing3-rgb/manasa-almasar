export function UnauthorizedScreen() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center" dir="rtl">
      <h1 className="text-2xl font-bold text-brand-navy">مفيش صلاحية</h1>
      <p className="text-brand-navy/70">حسابك مش معاه صلاحية للوصول للصفحة دي.</p>
      <a href="/dashboard" className="text-brand-blue underline">
        الرجوع للوحة التحكم
      </a>
    </div>
  );
}

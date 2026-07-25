export function StatsCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl2 bg-white p-5 shadow-sm">
      <p className="text-sm text-brand-navy/60">{label}</p>
      <p className="mt-1 text-3xl font-bold text-brand-blue">{value.toLocaleString("ar-EG")}</p>
    </div>
  );
}

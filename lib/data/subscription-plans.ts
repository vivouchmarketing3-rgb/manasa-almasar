// Client-safe plan constants — kept separate from subscription-queries.ts
// (which imports lib/supabase/server and therefore can't be pulled into a
// "use client" component bundle).
export const PLAN_PRICES_SAR: Record<string, number> = {
  free: 0,
  monthly: 39,
  yearly: 349,
  family: 69,
  school: 999,
  center: 1999,
};

export const PLAN_LABELS: Record<string, string> = {
  free: "مجاني",
  monthly: "شهري",
  yearly: "سنوي",
  family: "عائلي",
  school: "مدرسة",
  center: "مركز تعليمي",
};

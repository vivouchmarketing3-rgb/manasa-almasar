import { createClient } from "@/lib/supabase/server";
import { PLAN_PRICES_SAR } from "./subscription-plans";

// Same note as the other data-query files: database.types.ts is a
// hand-written stub, so queries here pin their shape explicitly.
// PLAN_PRICES_SAR / PLAN_LABELS live in ./subscription-plans (client-safe,
// no server imports) — import from there directly, not through this file,
// in any "use client" component.

export interface SubscriptionRow {
  id: string;
  plan: string;
  status: string;
  currentPeriodEnd: string | null;
  trialEndsAt: string | null;
}

export async function getMySubscription(profileId: string): Promise<SubscriptionRow | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("id, plan, status, current_period_end, trial_ends_at")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single<{
      id: string;
      plan: string;
      status: string;
      current_period_end: string | null;
      trial_ends_at: string | null;
    }>();

  if (!data) return null;
  return {
    id: data.id,
    plan: data.plan,
    status: data.status,
    currentPeriodEnd: data.current_period_end,
    trialEndsAt: data.trial_ends_at,
  };
}

/** Creates a pending subscription + invoice row. This is the hand-off point
 * to a real payment provider: swap the body of this function for a real
 * Stripe/Moyasar/Tap "create checkout session" call, and let their webhook
 * flip the invoice/subscription status to paid/active instead of doing it
 * here directly. Kept synchronous + free of any provider SDK so the rest
 * of the app doesn't depend on which provider you pick. */
export async function startCheckout(
  profileId: string,
  plan: "monthly" | "yearly" | "family"
): Promise<{ subscriptionId: string; amount: number }> {
  const supabase = await createClient();
  const amount = PLAN_PRICES_SAR[plan];

  const { data: subscription, error: subError } = await supabase
    .from("subscriptions")
    .insert({ profile_id: profileId, plan, status: "trialing" } as never)
    .select("id")
    .single<{ id: string }>();
  if (subError) throw subError;

  const { error: invError } = await supabase.from("invoices").insert({
    subscription_id: subscription.id,
    amount,
    currency: "SAR",
    status: "pending",
  } as never);
  if (invError) throw invError;

  return { subscriptionId: subscription.id, amount };
}

export interface AdminSubscriptionRow {
  id: string;
  ownerName: string;
  plan: string;
  status: string;
  createdAt: string;
}

export async function listAllSubscriptions(): Promise<AdminSubscriptionRow[]> {
  const supabase = await createClient();

  const { data: subs } = await supabase
    .from("subscriptions")
    .select("id, profile_id, plan, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<{ id: string; profile_id: string | null; plan: string; status: string; created_at: string }[]>();

  const profileIds = (subs ?? []).map((s) => s.profile_id).filter((id): id is string => !!id);
  const { data: profiles } =
    profileIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", profileIds)
          .returns<{ id: string; full_name: string }[]>()
      : { data: [] as { id: string; full_name: string }[] };

  const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return (subs ?? []).map((s) => ({
    id: s.id,
    ownerName: s.profile_id ? nameMap.get(s.profile_id) ?? "—" : "—",
    plan: s.plan,
    status: s.status,
    createdAt: s.created_at,
  }));
}

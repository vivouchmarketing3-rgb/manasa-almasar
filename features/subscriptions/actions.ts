"use server";

import { revalidatePath } from "next/cache";
import { requireAuth, requireRole } from "@/lib/auth/guards";
import { startCheckout } from "@/lib/data/subscription-queries";

export async function startCheckoutAction(plan: "monthly" | "yearly" | "family") {
  const session = await requireAuth();
  const result = await startCheckout(session.userId, plan);
  revalidatePath("/billing");
  return result;
}

// Placeholder for a real payment provider's webhook handler. When you wire
// Stripe/Moyasar/Tap, their webhook (a route handler, not a server action —
// see supabase/README.md-style note below) should call something like this
// after verifying the payment succeeded:
export async function markInvoicePaid(invoiceId: string, subscriptionId: string) {
  await requireRole("super_admin", "finance"); // real webhook uses a signature check instead
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  await supabase.from("invoices").update({ status: "paid" } as never).eq("id", invoiceId);
  await supabase.from("subscriptions").update({ status: "active" } as never).eq("id", subscriptionId);
}

import { requireGuest } from "@/lib/auth/guards";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  await requireGuest();
  return <ForgotPasswordForm />;
}

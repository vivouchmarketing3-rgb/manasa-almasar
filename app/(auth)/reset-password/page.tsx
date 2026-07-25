import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

// No requireGuest here — user arrives via a one-time recovery link while
// Supabase treats them as signed-in for the duration of that link only.
export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}

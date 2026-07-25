import { requireGuest } from "@/lib/auth/guards";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage() {
  await requireGuest();
  return <LoginForm />;
}

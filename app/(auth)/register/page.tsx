import { requireGuest } from "@/lib/auth/guards";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default async function RegisterPage() {
  await requireGuest();
  return <RegisterForm />;
}

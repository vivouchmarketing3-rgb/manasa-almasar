import { EmailVerificationScreen } from "@/components/auth/EmailVerificationScreen";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  return <EmailVerificationScreen email={email ?? ""} />;
}

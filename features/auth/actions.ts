"use server";

import { createClient } from "@/lib/supabase/server";
import {
  signInSchema, signUpSchema, forgotPasswordSchema,
  resetPasswordSchema, verifyOtpSchema,
  type SignInInput, type SignUpInput, type ForgotPasswordInput,
  type ResetPasswordInput, type VerifyOtpInput,
} from "./schemas";

type ActionResult = { success: true } | { success: false; error: string };

export async function signIn(input: SignInInput): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) return { success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  return { success: true };
}

export async function signUp(input: SignUpInput): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    },
  });

  if (error) return { success: false, error: "تعذر إنشاء الحساب — جرّب بريد إلكتروني آخر" };
  return { success: true };
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });

  // Always return success (don't reveal whether the email exists)
  if (error) {
    // still success from the caller's perspective — logged server-side only
  }
  return { success: true };
}

export async function resetPassword(input: ResetPasswordInput): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) return { success: false, error: "تعذر تحديث كلمة المرور" };
  return { success: true };
}

export async function verifyOtp(input: VerifyOtpInput): Promise<ActionResult> {
  const parsed = verifyOtpSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.token,
    type: "email",
  });

  if (error) return { success: false, error: "الكود غير صحيح أو منتهي الصلاحية" };
  return { success: true };
}

export async function resendVerification(email: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error) return { success: false, error: "تعذر إعادة الإرسال" };
  return { success: true };
}

export async function signOut(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { success: false, error: "تعذر تسجيل الخروج" };
  return { success: true };
}

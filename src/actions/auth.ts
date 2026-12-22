"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { authErrorMessage } from "@/lib/auth-errors";
import { siteUrl } from "@/lib/env";
import {
  email,
  fieldErrors,
  formValues,
  fullName,
  newPassword,
  optionalPhone,
  type FormState,
} from "@/lib/form";
import { beginLogin, recordLogin } from "@/lib/login-log";
import { createClient } from "@/lib/supabase";
import { safePath } from "@/lib/url";

const callbackUrl = (next: string) => `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`;

const signUpSchema = z
  .object({
    full_name: fullName,
    email,
    phone: optionalPhone,
    password: newPassword,
    password_confirm: z.string(),
  })
  .refine((data) => data.password === data.password_confirm, {
    path: ["password_confirm"],
    error: "كلمتا المرور غير متطابقتين",
  });

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["full_name", "email", "phone"]);
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const next = safePath(formData.get("next"), "/orders");
  const { full_name, phone, password } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password,
    options: { data: { full_name, phone }, emailRedirectTo: callbackUrl(next) },
  });
  if (error) {
    console.error("signUp:", error.code, error.message);
    return { message: authErrorMessage(error), values };
  }

  // جلسة مباشرة تعني أن تأكيد البريد متوقف في إعدادات Supabase.
  if (data.session) {
    await recordLogin(parsed.data.email, { success: true, method: "password" });
    redirect(next);
  }
  return { ok: true, values: { email: parsed.data.email } };
}

export async function resendConfirmation(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { message: "البريد غير صحيح." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
    options: { emailRedirectTo: callbackUrl(safePath(formData.get("next"), "/orders")) },
  });
  if (error) {
    console.error("resend:", error.code, error.message);
    return { message: authErrorMessage(error) };
  }
  return { ok: true, message: "أرسلنا رسالة جديدة. تحقق أيضاً من مجلد الرسائل غير المرغوبة." };
}

const loginSchema = z.object({
  email,
  password: z.string({ error: "اكتب كلمة المرور" }).min(1, "اكتب كلمة المرور"),
});

/** كل محاولة تُكتب في login_logs. إذا تعذرت الكتابة لا يكتمل الدخول. */
async function attemptLogin(
  address: string,
  password: string,
): Promise<{ role: string } | { refused: string }> {
  if (!(await beginLogin(address))) {
    return { refused: "محاولات خاطئة كثيرة. انتظر 15 دقيقة ثم حاول مجدداً." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: address, password });
  if (error) {
    const reason = error.code ?? "unknown";
    await recordLogin(address, { success: false, method: "password", reason });
    return { refused: authErrorMessage(error) };
  }

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_blocked")
      .eq("id", data.user.id)
      .single()
      .throwOnError();
    if (!profile.is_blocked) {
      await recordLogin(address, { success: true, method: "password" });
      return { role: profile.role };
    }
    await recordLogin(address, { success: false, method: "password", reason: "blocked" });
  } catch (cause) {
    await supabase.auth.signOut({ scope: "local" });
    throw cause;
  }
  await supabase.auth.signOut({ scope: "local" });
  return { refused: "هذا الحساب موقوف. تواصل معنا لمعرفة السبب." };
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  let result;
  try {
    result = await attemptLogin(parsed.data.email, parsed.data.password);
  } catch (cause) {
    console.error("login:", cause);
    return { message: "تعذر تسجيل الدخول الآن. حاول مجدداً بعد قليل.", values };
  }
  if ("refused" in result) return { message: result.refused, values };
  redirect(safePath(formData.get("next"), result.role === "admin" ? "/admin" : "/orders"));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["email"]);
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) return { errors: { email: parsed.error.issues[0].message }, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: callbackUrl("/reset-password"),
  });
  if (error) {
    console.error("resetPasswordForEmail:", error.code, error.message);
    return { message: authErrorMessage(error), values };
  }
  return { ok: true, values: { email: parsed.data } };
}

const resetSchema = z
  .object({ password: newPassword, password_confirm: z.string() })
  .refine((data) => data.password === data.password_confirm, {
    path: ["password_confirm"],
    error: "كلمتا المرور غير متطابقتين",
  });

export async function resetPassword(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) redirect("/forgot-password?notice=link");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    console.error("updateUser:", error.code, error.message);
    return { message: authErrorMessage(error) };
  }
  // من كان داخلاً بكلمة المرور القديمة على جهاز آخر يخرج الآن.
  await supabase.auth.signOut({ scope: "others" });
  redirect("/orders?notice=password");
}

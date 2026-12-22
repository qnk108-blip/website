import type { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { recordLogin } from "@/lib/login-log";
import { createClient } from "@/lib/supabase";
import { safePath } from "@/lib/url";

/**
 * روابط البريد تعود إلى هنا: تأكيد الحساب واستعادة كلمة المرور.
 * - token_hash: من قوالب البريد في supabase/templates، ويعمل من أي متصفح أو جهاز.
 * - code: من قوالب Supabase الافتراضية، ويعمل من المتصفح الذي طُلبت منه الرسالة.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safePath(params.get("next"), "/orders");
  const recovery = params.get("type") === "recovery" || next === "/reset-password";
  const failed = recovery ? "/forgot-password?notice=link" : "/login?notice=confirm";

  const tokenHash = params.get("token_hash");
  const code = params.get("code");
  if (!tokenHash && !code) redirect(failed);

  const supabase = await createClient();
  const { data, error } = tokenHash
    ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: recovery ? "recovery" : "email" })
    : await supabase.auth.exchangeCodeForSession(code!);
  if (error || !data.user) {
    console.error("auth callback:", error?.code, error?.message);
    redirect(failed);
  }

  const address = data.user.email ?? "";
  const method = recovery ? "recovery" : "email_link";
  const { data: profile } = await supabase
    .from("profiles")
    .select("is_blocked")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile || profile.is_blocked) {
    await supabase.auth.signOut({ scope: "local" });
    await recordLogin(address, { success: false, method, reason: "blocked" });
    redirect("/login?notice=blocked");
  }

  await recordLogin(address, { success: true, method });
  redirect(recovery ? "/reset-password" : next);
}

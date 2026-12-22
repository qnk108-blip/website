import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { LoginForm } from "@/components/auth-forms";
import { Notice } from "@/components/form";
import { getProfile } from "@/lib/session";
import { param, safePath, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const next = safePath(param(query.next), "");
  if (await getProfile()) redirect(next || "/orders");

  const notice = param(query.notice);
  return (
    <AuthCard
      title="تسجيل الدخول"
      intro={
        next.startsWith("/order?") || next === "/order"
          ? "سجّل الدخول أو أنشئ حساباً لإرسال طلبك ومتابعته."
          : undefined
      }
    >
      <div className="space-y-5">
        {notice === "confirm" && (
          <Notice tone="pending">
            لم نتمكن من إكمال الدخول من هذا الرابط. إذا فتحته للمرة الأولى فقد تم تأكيد بريدك، ويمكنك تسجيل
            الدخول الآن.
          </Notice>
        )}
        {notice === "blocked" && <Notice tone="danger">هذا الحساب موقوف. تواصل معنا لمعرفة السبب.</Notice>}
        <LoginForm next={next || undefined} />
      </div>
    </AuthCard>
  );
}

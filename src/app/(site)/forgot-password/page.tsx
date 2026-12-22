import type { Metadata } from "next";
import { AuthCard } from "@/components/auth-card";
import { ForgotPasswordForm } from "@/components/auth-forms";
import { Notice } from "@/components/form";
import { param, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "استعادة كلمة المرور" };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const notice = param((await searchParams).notice);
  return (
    <AuthCard title="استعادة كلمة المرور" intro="اكتب بريدك لنرسل لك رابطاً لاختيار كلمة مرور جديدة.">
      <div className="space-y-5">
        {notice === "link" && (
          <Notice tone="danger">
            الرابط منتهي أو استُخدم من قبل، أو فُتح في متصفح غير الذي طلبته منه. اطلب رابطاً جديداً.
          </Notice>
        )}
        <ForgotPasswordForm />
      </div>
    </AuthCard>
  );
}

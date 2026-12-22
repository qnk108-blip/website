import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { ResetPasswordForm } from "@/components/auth-forms";
import { getProfile } from "@/lib/session";

export const metadata: Metadata = { title: "كلمة مرور جديدة" };

export default async function ResetPasswordPage() {
  const profile = await getProfile();
  if (!profile) redirect("/forgot-password?notice=link");
  return (
    <AuthCard
      title="كلمة مرور جديدة"
      intro={
        <>
          للحساب <bdi className="font-bold text-fg">{profile.email}</bdi>
        </>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth-card";
import { SignUpForm } from "@/components/auth-forms";
import { getProfile } from "@/lib/session";
import { param, safePath, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "إنشاء حساب" };

export default async function SignUpPage({ searchParams }: { searchParams: SearchParams }) {
  const next = safePath(param((await searchParams).next), "");
  if (await getProfile()) redirect(next || "/orders");
  return (
    <AuthCard title="إنشاء حساب">
      <SignUpForm next={next || undefined} />
    </AuthCard>
  );
}

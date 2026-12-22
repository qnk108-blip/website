import "server-only";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Tables } from "./db";
import { createClient } from "./supabase";

export type Profile = Tables["profiles"]["Row"];

/** صاحب الجلسة الحالية، أو null للزائر وللحساب المحظور. الدور يُقرأ من قاعدة البيانات في كل طلب. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const id = auth?.claims.sub;
  if (!id) return null;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`profiles: ${error.message}`);
  return data && !data.is_blocked ? data : null;
});

export async function requireUser(returnTo: string): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return profile;
}

/** غير الأدمن يرى صفحة 404 نفسها التي تظهر لأي عنوان غير موجود. */
export async function requireAdmin(): Promise<Profile> {
  const profile = await getProfile();
  if (profile?.role !== "admin") notFound();
  return profile;
}

/** عنوان صفحة في لوحة التحكم. لغير الأدمن يبقى فارغاً، فلا يكشف عنوان المتصفح وجود اللوحة. */
export const adminMetadata = (metadata: Metadata) => async (): Promise<Metadata> =>
  (await getProfile())?.role === "admin" ? metadata : {};

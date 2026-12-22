import "server-only";
import { headers } from "next/headers";
import { userAgent } from "next/server";
import { loginLogSecret } from "./env";
import { createAnonClient } from "./supabase";

type LoginMethod = "password" | "email_link" | "recovery";
type LoginResult =
  { success: true; method: LoginMethod } | { success: false; method: LoginMethod; reason: string };

async function visitor() {
  const list = await headers();
  const { browser, os, device } = userAgent({ headers: list });
  const name = [
    browser.name,
    [os.name, os.version].filter(Boolean).join(" "),
    [device.vendor, device.model].filter(Boolean).join(" "),
  ];
  return {
    p_secret: loginLogSecret(),
    // Vercel يكتب هذا الـ header بنفسه، فلا يستطيع الزائر تزويره.
    p_ip: list.get("x-forwarded-for")?.split(",")[0].trim() || "unknown",
    p_user_agent: list.get("user-agent") ?? "",
    p_device: name.filter(Boolean).join(" · "),
  };
}

/** يعيد false إذا تجاوزت المحاولات الخاطئة الحد المسموح. يُستدعى قبل كل محاولة دخول. */
export async function beginLogin(email: string): Promise<boolean> {
  const { data, error } = await createAnonClient().rpc("begin_login", {
    p_email: email,
    ...(await visitor()),
  });
  if (error) throw new Error(`begin_login: ${error.message}`);
  return data;
}

export async function recordLogin(email: string, result: LoginResult): Promise<void> {
  const { error } = await createAnonClient().rpc("record_login", {
    p_email: email,
    p_success: result.success,
    p_reason: result.success ? "" : result.reason,
    p_method: result.method,
    ...(await visitor()),
  });
  if (error) throw new Error(`record_login: ${error.message}`);
}

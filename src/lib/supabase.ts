import "server-only";
import { createServerClient, type CookieOptionsWithName } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { siteUrl, supabaseKey, supabaseUrl } from "./env";

// httpOnly: لا يستطيع أي كود في المتصفح قراءة جلسة المستخدم.
export const sessionCookie: CookieOptionsWithName = {
  path: "/",
  sameSite: "lax",
  httpOnly: true,
  secure: siteUrl().startsWith("https://"),
};

/** يعمل بصلاحيات صاحب الجلسة، فتطبق قاعدة البيانات سياسات RLS عليه. */
export async function createClient() {
  const store = await cookies();
  return createServerClient<Database>(supabaseUrl(), supabaseKey(), {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => store.getAll(),
      setAll(items) {
        try {
          for (const { name, value, options } of items) store.set(name, value, options);
        } catch {
          // صفحات الخادم لا تستطيع كتابة cookies. تجديد الجلسة يتم في proxy.ts.
        }
      },
    },
  });
}

/** بلا جلسة: للمحتوى العام وسجل الدخول. */
export function createAnonClient() {
  return createPlainClient<Database>(supabaseUrl(), supabaseKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

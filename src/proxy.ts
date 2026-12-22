import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseKey, supabaseUrl } from "@/lib/env";
import { sessionCookie } from "@/lib/supabase";

const isDev = process.env.NODE_ENV === "development";

function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data: https: ${new URL(supabaseUrl()).origin}`,
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(isDev ? [] : ["frame-ancestors 'none'"]),
  ].join("; ");
}

/**
 * يجدد جلسة المستخدم قبل عرض الصفحة، ويضيف Content-Security-Policy.
 * التحقق من صلاحية الأدمن لا يتم هنا، بل في كل صفحة وكل إجراء (requireAdmin) وفي قاعدة البيانات.
 */
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = contentSecurityPolicy(nonce);
  const refreshed: Parameters<typeof NextResponse.prototype.cookies.set>[] = [];
  const responseHeaders: Record<string, string> = { "Content-Security-Policy": csp };

  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookieOptions: sessionCookie,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, noCacheHeaders) {
        for (const { name, value, options } of items) {
          request.cookies.set(name, value);
          refreshed.push([name, value, options]);
        }
        Object.assign(responseHeaders, noCacheHeaders);
      },
    },
  });
  await supabase.auth.getClaims();

  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", csp);
  const response = NextResponse.next({ request: { headers } });
  for (const cookie of refreshed) response.cookies.set(...cookie);
  for (const [name, value] of Object.entries(responseHeaders)) response.headers.set(name, value);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|brand/|.*\\.(?:png|jpg|webp|ico)$).*)"],
};

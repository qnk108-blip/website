const BASE = "http://site.invalid";

/** يقبل مساراً داخل الموقع فقط، فلا يُستغل رابط الدخول للتحويل إلى موقع آخر. */
export function safePath(value: unknown, fallback: string): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;
  if (!URL.canParse(value, BASE)) return fallback;
  const url = new URL(value, BASE);
  const path = url.pathname + url.search + url.hash;
  // المسار "/.//evil.com" يصبح "//evil.com" بعد التطبيع، والمتصفح يعتبره موقعاً آخر.
  return url.origin === BASE && !path.startsWith("//") ? path : fallback;
}

export function whatsappUrl(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "").replace(/^00/, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

type SearchValue = string | string[] | undefined;
export type SearchParams = Promise<Record<string, SearchValue>>;

/** أول قيمة نصية لمتغير في الرابط. */
export const param = (value: SearchValue): string => (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

export const isUuid = (value: string): boolean => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

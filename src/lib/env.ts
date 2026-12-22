import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

// لا يبدأ أي متغير بـ NEXT_PUBLIC: المتصفح لا يتصل بـ Supabase مباشرة.
export const supabaseUrl = () => required("SUPABASE_URL");
export const supabaseKey = () => required("SUPABASE_PUBLISHABLE_KEY");
export const loginLogSecret = () => required("LOGIN_LOG_SECRET");

export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

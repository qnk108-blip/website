import type { Metadata, Viewport } from "next";
import { getSiteContent } from "@/lib/content";
import { siteUrl } from "@/lib/env";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * كل الصفحات تُعرض عند الطلب: تعديلات لوحة التحكم تظهر فوراً دون إعادة نشر،
 * و nonce في Content-Security-Policy (انظر src/proxy.ts) يتغير مع كل طلب.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { text } = await getSiteContent();
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${text.brand_name} | ${text.tagline}`,
      template: `%s | ${text.brand_name}`,
    },
    description: text.hero_description,
    openGraph: { type: "website", locale: "ar", siteName: text.brand_name },
  };
}

export const viewport: Viewport = { themeColor: "#0a0e17" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={fontVariables}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}

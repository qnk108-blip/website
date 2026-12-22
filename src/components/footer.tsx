import Link from "next/link";
import { getSiteContent } from "@/lib/content";

export async function Footer() {
  const { text } = await getSiteContent();
  return (
    <footer className="night border-t border-line bg-page text-muted">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} {text.brand_name}. {text.footer_text}
        </p>
        <nav aria-label="روابط سريعة" className="flex gap-5 font-bold">
          <Link href="/order" className="hover:text-fg">
            اطلب خدمة
          </Link>
          <Link href="/orders" className="hover:text-fg">
            طلباتي
          </Link>
          <Link href="/#contact" className="hover:text-fg">
            تواصل معنا
          </Link>
        </nav>
      </div>
    </footer>
  );
}

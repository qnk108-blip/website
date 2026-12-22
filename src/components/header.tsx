import Link from "next/link";
import { logout } from "@/actions/auth";
import { getSiteContent } from "@/lib/content";
import { getProfile } from "@/lib/session";
import { MobileMenu } from "./mobile-menu";
import { SiteImage } from "./site-image";

const LINKS = [
  { href: "/#templates", label: "القوالب" },
  { href: "/#services", label: "الخدمات" },
  { href: "/#steps", label: "كيف تشتري" },
  { href: "/#contact", label: "تواصل معنا" },
];

export async function Header() {
  const [{ text, image }, profile] = await Promise.all([getSiteContent(), getProfile()]);
  const account = profile
    ? [{ href: "/orders", label: "طلباتي" }]
    : [
        { href: "/login", label: "تسجيل الدخول" },
        { href: "/signup", label: "إنشاء حساب" },
      ];

  return (
    <header className="night sticky top-0 z-40 border-b border-line bg-page text-fg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 rounded-lg">
          <SiteImage
            src={image.logo || "/brand/logo.webp"}
            alt=""
            width={114}
            height={63}
            loading="eager"
            className="h-9 w-auto max-w-32 object-contain"
          />
          <span className="font-extrabold whitespace-nowrap">{text.brand_name}</span>
        </Link>

        <nav aria-label="أقسام الموقع" className="hidden gap-6 text-sm font-bold text-muted lg:flex">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-fg">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto hidden items-center gap-2 sm:flex">
          {account.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={`btn ${index === account.length - 1 ? "btn-primary" : "btn-quiet"}`}
            >
              {link.label}
            </Link>
          ))}
          {profile && <LogoutButton />}
        </div>

        <MobileMenu>
          {[...LINKS, ...account].map((link) => (
            <Link key={link.href} href={link.href} className="rounded-lg px-3 py-3 font-bold hover:bg-raised">
              {link.label}
            </Link>
          ))}
          {profile && <LogoutButton className="mt-2 w-full" />}
        </MobileMenu>
      </div>
    </header>
  );
}

export function LogoutButton({ className = "" }: { className?: string }) {
  return (
    <form action={logout} className="grow">
      <button type="submit" className={`btn btn-quiet ${className}`}>
        تسجيل الخروج
      </button>
    </form>
  );
}

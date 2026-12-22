import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";
import { LogoutButton } from "@/components/header";
import { SiteImage } from "@/components/site-image";
import { getSiteContent } from "@/lib/content";
import { adminMetadata, requireAdmin } from "@/lib/session";

export const generateMetadata = adminMetadata({
  title: { default: "لوحة التحكم", template: "%s | لوحة التحكم" },
  robots: { index: false, follow: false },
});

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const profile = await requireAdmin();
  const { text, image } = await getSiteContent();
  return (
    <div className="night min-h-dvh bg-page text-fg lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-line bg-surface max-lg:grid max-lg:grid-cols-[1fr_auto] max-lg:items-center max-lg:border-b lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-e">
        <div className="flex items-center gap-3 px-4 py-3 lg:border-b lg:border-line lg:p-5">
          <SiteImage
            src={image.logo || "/brand/logo.webp"}
            alt=""
            width={114}
            height={63}
            className="h-8 w-auto max-w-20 object-contain"
          />
          <div className="min-w-0 max-sm:sr-only">
            <p className="font-extrabold">{text.brand_name}</p>
            <p className="text-xs text-muted">لوحة التحكم</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 lg:order-last lg:mt-auto lg:flex-wrap lg:border-t lg:border-line lg:py-4">
          <p className="min-w-0 basis-full truncate text-sm text-muted max-lg:hidden" dir="ltr">
            {profile.email}
          </p>
          <Link href="/" className="btn btn-quiet px-3 lg:grow">
            الموقع
          </Link>
          <LogoutButton className="px-3 lg:w-full" />
        </div>
        <AdminNav />
      </aside>
      <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "الصفحة غير موجودة" };

export default function NotFound() {
  return (
    <main className="night circuit-grid flex min-h-dvh flex-col items-center justify-center bg-page px-6 text-center text-fg">
      <p className="text-7xl font-extrabold text-gold" dir="ltr">
        404
      </p>
      <h1 className="mt-4 text-2xl font-extrabold">هذه الصفحة غير موجودة</h1>
      <p className="mt-2 text-muted">قد يكون الرابط قديماً أو فيه خطأ في الكتابة.</p>
      <Link href="/" className="btn btn-primary mt-8">
        العودة إلى الرئيسية
      </Link>
    </main>
  );
}

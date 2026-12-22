"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-extrabold">تعذر تحميل هذه الصفحة</h1>
      <p className="mt-2 max-w-md text-muted">حدث خطأ أثناء الاتصال بالخادم. حاول مجدداً بعد لحظات.</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary mt-6">
        إعادة المحاولة
      </button>
    </main>
  );
}

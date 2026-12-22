"use client";

// تظهر فقط إذا فشل تحميل محتوى الموقع كله، مثل انقطاع قاعدة البيانات. لا تعتمد على أي ملف آخر.
export default function GlobalError() {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeContent: "center",
          gap: 8,
          padding: 24,
          textAlign: "center",
          background: "#0a0e17",
          color: "#f1f5f9",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <title>الموقع غير متاح مؤقتاً</title>
        <h1 style={{ fontSize: 24, margin: 0 }}>الموقع غير متاح مؤقتاً</h1>
        <p style={{ margin: 0 }}>
          نعمل على إعادته.{" "}
          <a href="" style={{ color: "#60a5fa" }}>
            حدّث الصفحة
          </a>{" "}
          بعد قليل.
        </p>
      </body>
    </html>
  );
}

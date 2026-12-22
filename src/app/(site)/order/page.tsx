import type { Metadata } from "next";
import { OrderForm } from "@/components/order-form";
import { getSiteContent } from "@/lib/content";
import { requireUser } from "@/lib/session";
import { param, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "طلب خدمة" };

export default async function OrderPage({ searchParams }: { searchParams: SearchParams }) {
  const key = param((await searchParams).item);
  const profile = await requireUser(key ? `/order?item=${encodeURIComponent(key)}` : "/order");
  const { services, templates } = await getSiteContent();
  const option = ({ id, title, price }: (typeof services)[number]) => ({ id, title, price });

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold">طلب خدمة</h1>
      <p className="mt-2 text-muted">
        أخبرنا بما تحتاجه. نراجع طلبك ونتواصل معك لتأكيد السعر والموعد قبل بدء العمل.
      </p>
      <div className="panel mt-8 p-6 sm:p-8">
        <OrderForm
          services={services.map(option)}
          templates={templates.map(option)}
          selected={[...services, ...templates].find((item) => item.key === key)?.id}
          phone={profile.phone}
        />
      </div>
    </div>
  );
}

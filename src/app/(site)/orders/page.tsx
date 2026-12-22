import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/form";
import { OrderProgress, StatusBadge } from "@/components/order-progress";
import { getSiteContent } from "@/lib/content";
import type { Order, OrderHistory } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { param, whatsappUrl, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "طلباتي" };

export default async function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  const profile = await requireUser("/orders");
  const query = await searchParams;
  const supabase = await createClient();

  // سياسات RLS تكفي للعميل. الشرط هنا لأن الأدمن يرى طلبات الجميع، وهذه الصفحة لطلباته هو.
  const [{ data: orders }, { data: history }, { text }] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .eq("customer_id", profile.id)
      .order("created_at", { ascending: false })
      .throwOnError(),
    supabase.from("order_history").select("*").eq("customer_id", profile.id).order("id").throwOnError(),
    getSiteContent(),
  ]);

  const created = param(query.created);
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold">طلباتي</h1>
        {orders.length > 0 && (
          <Link href="/order" className="btn btn-primary">
            طلب جديد
          </Link>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {orders.some((order) => String(order.order_number) === created) && (
          <Notice tone="completed">استلمنا طلبك رقم {created}. سنراجعه ونتواصل معك قريباً.</Notice>
        )}
        {param(query.notice) === "password" && <Notice tone="completed">تم تغيير كلمة المرور.</Notice>}

        {orders.length === 0 ? (
          <div className="panel p-10 text-center">
            <h2 className="text-xl font-extrabold">لا توجد طلبات بعد</h2>
            <p className="mt-2 text-muted">اختر قالباً جاهزاً أو اطلب خدمة، وتابع حالة الطلب من هنا.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/order" className="btn btn-primary">
                اطلب خدمة
              </Link>
              <Link href="/#templates" className="btn btn-quiet">
                تصفح القوالب
              </Link>
            </div>
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              history={history.filter((entry) => entry.order_id === order.id)}
              brand={text.brand_name}
              whatsapp={text.contact_whatsapp}
            />
          ))
        )}
      </div>
    </div>
  );
}

function OrderCard({
  order,
  history,
  brand,
  whatsapp,
}: {
  order: Order;
  history: OrderHistory[];
  brand: string;
  whatsapp?: string;
}) {
  return (
    <article className="panel p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="text-xl font-extrabold">{order.item_title}</h2>
          <p className="mt-1 text-sm text-muted">
            طلب رقم {order.order_number} · {formatDate(order.created_at)}
            {order.price !== null && (
              <>
                {" · "}
                <span className="font-bold text-fg">{formatPrice(order.price)}</span>
              </>
            )}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6">
        <OrderProgress status={order.status} history={history} />
      </div>

      {order.admin_note && (
        <div className="mt-6 rounded-xl bg-raised p-4">
          <h3 className="text-sm font-bold">رد {brand}</h3>
          <p className="mt-1 whitespace-pre-line">{order.admin_note}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-t border-line pt-5 text-sm">
        <details className="min-w-0 basis-80 grow">
          <summary className="font-bold text-link">تفاصيل الطلب</summary>
          <p className="mt-3 break-words whitespace-pre-line text-muted">{order.details}</p>
        </details>
        {whatsapp && (
          <a
            href={whatsappUrl(
              whatsapp,
              `مرحباً، أستفسر عن طلبي رقم ${order.order_number} (${order.item_title}).`,
            )}
            target="_blank"
            rel="noopener"
            className="font-bold text-link underline-offset-4 hover:underline"
          >
            اسأل عن الطلب عبر واتساب
          </a>
        )}
      </div>
    </article>
  );
}

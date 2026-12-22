import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteOrder } from "@/actions/admin";
import { OrderEditor } from "@/components/admin-forms";
import { PageTitle } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { OrderHistoryList } from "@/components/log-lists";
import { StatusBadge } from "@/components/order-progress";
import { formatDateTime } from "@/lib/format";
import { CONTENT_LABEL } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { isUuid, whatsappUrl } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "تفاصيل الطلب" });

export default async function AdminOrder({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const [{ data: order }, { data: history }] = await Promise.all([
    supabase.from("orders").select("*").eq("id", id).maybeSingle().throwOnError(),
    supabase
      .from("order_history")
      .select("*")
      .eq("order_id", id)
      .order("id", { ascending: false })
      .throwOnError(),
  ]);
  if (!order) notFound();

  const contact = [
    { label: "العميل", value: order.customer_name || "بلا اسم" },
    {
      label: "البريد",
      value: (
        <a href={`mailto:${order.customer_email}`} dir="ltr" className="hover:text-link">
          {order.customer_email}
        </a>
      ),
    },
    {
      label: "الهاتف",
      value: (
        <a
          href={whatsappUrl(
            order.customer_phone,
            `مرحباً ${order.customer_name}، بخصوص طلبك رقم ${order.order_number} (${order.item_title}).`,
          )}
          target="_blank"
          rel="noopener"
          dir="ltr"
          className="hover:text-link"
        >
          {order.customer_phone}
        </a>
      ),
    },
    { label: "النوع", value: CONTENT_LABEL[order.item_type] },
    { label: "أُرسل في", value: formatDateTime(order.created_at) },
  ];

  return (
    <>
      <PageTitle
        title={`#${order.order_number} ${order.item_title}`}
        back={{ href: "/admin/orders", label: "الطلبات" }}
      >
        <StatusBadge status={order.status} />
      </PageTitle>

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr] xl:items-start">
        <section className="panel p-5 sm:p-6">
          <OrderEditor order={order} />
        </section>
        <section className="panel p-5 sm:p-6">
          <dl className="space-y-3">
            {contact.map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0 text-end font-bold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {order.customer_id ? (
            <Link
              href={`/admin/customers/${order.customer_id}`}
              className="mt-5 inline-block text-sm font-bold text-link hover:underline"
            >
              صفحة العميل
            </Link>
          ) : (
            <p className="mt-5 text-sm text-muted">حُذف حساب هذا العميل.</p>
          )}
        </section>
      </div>

      <section className="panel mt-6 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">ما كتبه العميل</h2>
        <p className="mt-3 break-words whitespace-pre-line">{order.details}</p>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-extrabold">سجل الطلب</h2>
        <OrderHistoryList history={history} link={false} />
      </section>

      <div className="mt-10">
        <ConfirmButton
          action={deleteOrder.bind(null, order.id)}
          title={`حذف الطلب رقم ${order.order_number}؟`}
          description="يختفي الطلب من صفحة العميل ومن هذه القائمة، ولا يمكن استرجاعه. يبقى الحذف مسجلاً في السجلات."
          confirm="حذف الطلب"
        >
          حذف الطلب
        </ConfirmButton>
      </div>
    </>
  );
}

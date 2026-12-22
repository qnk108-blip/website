import { Empty, PageTitle, Pagination, SearchBar, Tabs } from "@/components/admin-ui";
import { OrderRows } from "@/components/order-rows";
import { anyContains, pageRange } from "@/lib/admin-query";
import { toLatinDigits } from "@/lib/format";
import { isOrderStatus, ORDER_STATUS, ORDER_STATUSES } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { param, type SearchParams } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "الطلبات" });

export default async function AdminOrders({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const status = param(params.status);
  const q = param(params.q);
  const { page, from, to } = pageRange(param(params.page));

  const supabase = await createClient();
  let query = supabase.from("orders").select("*", { count: "exact" });
  if (isOrderStatus(status)) query = query.eq("status", status);
  if (q) {
    const number = toLatinDigits(q).replace(/^#/, "");
    const columns = ["customer_name", "customer_email", "customer_phone", "item_title"];
    query = query.or(
      /^\d{1,12}$/.test(number)
        ? `order_number.eq.${number},${anyContains(["customer_phone"], number)}`
        : anyContains(columns, q),
    );
  }
  const { data, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to)
    .throwOnError();

  const href = (value: string) =>
    `/admin/orders?${new URLSearchParams({ ...(value && { status: value }), ...(q && { q }) })}`;
  return (
    <>
      <PageTitle title="الطلبات" />
      <SearchBar
        action="/admin/orders"
        label="ابحث برقم الطلب أو اسم العميل أو بريده"
        value={q}
        keep={{ status }}
      />
      <Tabs
        label="حالة الطلب"
        current={isOrderStatus(status) ? status : ""}
        items={[
          { value: "", label: "الكل", href: href("") },
          ...ORDER_STATUSES.map((value) => ({ value, label: ORDER_STATUS[value], href: href(value) })),
        ]}
      />
      {data.length > 0 ? <OrderRows orders={data} /> : <Empty>لا توجد طلبات مطابقة.</Empty>}
      <Pagination path="/admin/orders" params={{ status, q }} page={page} total={count ?? 0} />
    </>
  );
}

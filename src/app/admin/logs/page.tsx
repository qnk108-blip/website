import { Empty, PageTitle, Pagination, SearchBar, Tabs } from "@/components/admin-ui";
import { AuditLogList, LoginLogList, OrderHistoryList } from "@/components/log-lists";
import { anyContains, pageRange } from "@/lib/admin-query";
import { toLatinDigits } from "@/lib/format";
import { TABLE } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { param, type SearchParams } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "السجلات" });

const TABS = [
  { value: "logins", label: "محاولات الدخول" },
  { value: "changes", label: "تغييرات لوحة التحكم" },
  { value: "orders", label: "تاريخ الطلبات" },
];

export default async function AdminLogs({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const tab = TABS.find(({ value }) => value === param(params.tab))?.value ?? "logins";
  const filter = param(tab === "logins" ? params.result : params.table);
  const q = param(params.q);
  const range = pageRange(param(params.page));

  return (
    <>
      <PageTitle title="السجلات" />
      <p className="-mt-3 mb-5 text-sm text-muted">
        للقراءة فقط. لا يستطيع أحد تعديل السجلات أو حذفها من الموقع.
      </p>
      <Tabs
        label="نوع السجل"
        current={tab}
        items={TABS.map((item) => ({ ...item, href: `/admin/logs?tab=${item.value}` }))}
      />
      {tab === "logins" && <Logins filter={filter} q={q} {...range} />}
      {tab === "changes" && <AuditLogs filter={filter} q={q} {...range} />}
      {tab === "orders" && <History q={q} {...range} />}
    </>
  );
}

type Range = { q: string; page: number; from: number; to: number };

const filterHref = (tab: string, name: string, value: string, q: string) =>
  `/admin/logs?${new URLSearchParams({ tab, ...(value && { [name]: value }), ...(q && { q }) })}`;

async function Logins({ filter, q, page, from, to }: Range & { filter: string }) {
  const supabase = await createClient();
  let query = supabase.from("login_logs").select("*", { count: "exact" });
  if (filter === "success" || filter === "failed") query = query.eq("success", filter === "success");
  if (q) query = query.or(anyContains(["email", "ip"], q));
  const { data, count } = await query.order("id", { ascending: false }).range(from, to).throwOnError();
  return (
    <>
      <SearchBar
        action="/admin/logs"
        label="ابحث بالبريد أو عنوان IP"
        value={q}
        keep={{ tab: "logins", result: filter }}
      />
      <Tabs
        label="نتيجة المحاولة"
        current={filter}
        items={[
          { value: "", label: "الكل" },
          { value: "success", label: "ناجحة" },
          { value: "failed", label: "فاشلة" },
        ].map((item) => ({ ...item, href: filterHref("logins", "result", item.value, q) }))}
      />
      {data.length > 0 ? <LoginLogList logs={data} /> : <Empty>لا توجد محاولات مطابقة.</Empty>}
      <Pagination
        path="/admin/logs"
        params={{ tab: "logins", result: filter, q }}
        page={page}
        total={count ?? 0}
      />
    </>
  );
}

async function AuditLogs({ filter, q, page, from, to }: Range & { filter: string }) {
  const supabase = await createClient();
  let query = supabase.from("audit_logs").select("*", { count: "exact" });
  if (filter in TABLE) query = query.eq("table_name", filter);
  if (q) query = query.or(anyContains(["actor_email", "record_label"], q));
  const { data, count } = await query.order("id", { ascending: false }).range(from, to).throwOnError();
  return (
    <>
      <SearchBar
        action="/admin/logs"
        label="ابحث ببريد الأدمن أو اسم العنصر"
        value={q}
        keep={{ tab: "changes", table: filter }}
      />
      <Tabs
        label="القسم"
        current={filter in TABLE ? filter : ""}
        items={[
          { value: "", label: "الكل" },
          ...Object.entries(TABLE).map(([value, label]) => ({ value, label })),
        ].map((item) => ({ ...item, href: filterHref("changes", "table", item.value, q) }))}
      />
      {data.length > 0 ? <AuditLogList logs={data} /> : <Empty>لا توجد تغييرات مطابقة.</Empty>}
      <Pagination
        path="/admin/logs"
        params={{ tab: "changes", table: filter, q }}
        page={page}
        total={count ?? 0}
      />
    </>
  );
}

async function History({ q, page, from, to }: Range) {
  const supabase = await createClient();
  let query = supabase.from("order_history").select("*", { count: "exact" });
  const number = toLatinDigits(q).replace(/^#/, "");
  if (q) query = query.eq("order_number", /^\d{1,12}$/.test(number) ? Number(number) : 0);
  const { data, count } = await query.order("id", { ascending: false }).range(from, to).throwOnError();
  return (
    <>
      <SearchBar action="/admin/logs" label="ابحث برقم الطلب" value={q} keep={{ tab: "orders" }} />
      {data.length > 0 ? <OrderHistoryList history={data} /> : <Empty>لا يوجد تاريخ مطابق.</Empty>}
      <Pagination path="/admin/logs" params={{ tab: "orders", q }} page={page} total={count ?? 0} />
    </>
  );
}

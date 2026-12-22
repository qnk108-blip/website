import Link from "next/link";
import { Empty, PageTitle, Pagination, SearchBar } from "@/components/admin-ui";
import { anyContains, pageRange } from "@/lib/admin-query";
import { formatDate, toLatinDigits } from "@/lib/format";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { param, type SearchParams } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "العملاء" });

export default async function AdminCustomers({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const q = param(params.q);
  const { page, from, to } = pageRange(param(params.page));

  const supabase = await createClient();
  let query = supabase.from("profiles").select("*", { count: "exact" });
  if (q) query = query.or(anyContains(["full_name", "email", "phone"], toLatinDigits(q)));
  const { data, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to)
    .throwOnError();

  const { data: orders } = await supabase
    .from("orders")
    .select("customer_id")
    .in(
      "customer_id",
      data.map((customer) => customer.id),
    )
    .throwOnError();
  const orderCount = (id: string) => orders.filter((order) => order.customer_id === id).length;

  return (
    <>
      <PageTitle title="العملاء" />
      <SearchBar action="/admin/customers" label="ابحث بالاسم أو البريد أو الهاتف" value={q} />
      {data.length > 0 ? (
        <ul className="panel divide-y divide-line overflow-hidden">
          {data.map((customer) => (
            <li key={customer.id}>
              <Link
                href={`/admin/customers/${customer.id}`}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3.5 hover:bg-raised sm:px-5"
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-bold">
                    {customer.full_name || "بلا اسم"}
                    {customer.role === "admin" && (
                      <span data-tone="pending" className="badge">
                        أدمن
                      </span>
                    )}
                    {customer.is_blocked && (
                      <span data-tone="danger" className="badge">
                        محظور
                      </span>
                    )}
                  </span>
                  <span className="block text-sm break-all text-muted">
                    <bdi>{customer.email}</bdi>
                    {customer.phone && (
                      <>
                        {" · "}
                        <bdi className="whitespace-nowrap">{customer.phone}</bdi>
                      </>
                    )}
                  </span>
                </span>
                <span className="text-sm text-muted">
                  عدد الطلبات: {orderCount(customer.id)} · انضم {formatDate(customer.created_at)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>لا يوجد عملاء مطابقون.</Empty>
      )}
      <Pagination path="/admin/customers" params={{ q }} page={page} total={count ?? 0} />
    </>
  );
}

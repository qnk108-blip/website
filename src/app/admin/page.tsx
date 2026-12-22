import Link from "next/link";
import { Empty, PageTitle } from "@/components/admin-ui";
import { OrderRows } from "@/components/order-rows";
import { requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";

export default async function AdminHome() {
  await requireAdmin();
  const supabase = await createClient();
  const since = new Date(new Date().getTime() - 24 * 60 * 60 * 1000).toISOString();
  const count = { count: "exact", head: true } as const;

  const [pending, active, completed, customers, failedLogins, latest] = await Promise.all([
    supabase.from("orders").select("*", count).eq("status", "pending").throwOnError(),
    supabase.from("orders").select("*", count).in("status", ["reviewing", "in_progress"]).throwOnError(),
    supabase.from("orders").select("*", count).eq("status", "completed").throwOnError(),
    supabase.from("profiles").select("*", count).eq("role", "customer").throwOnError(),
    supabase
      .from("login_logs")
      .select("*", count)
      .eq("success", false)
      .gte("created_at", since)
      .throwOnError(),
    supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(6).throwOnError(),
  ]);

  const stats = [
    { label: "بانتظار المراجعة", value: pending.count, href: "/admin/orders?status=pending" },
    { label: "قيد العمل", value: active.count, href: "/admin/orders?status=in_progress" },
    { label: "طلبات مكتملة", value: completed.count, href: "/admin/orders?status=completed" },
    { label: "العملاء", value: customers.count, href: "/admin/customers" },
    {
      label: "دخول فاشل خلال 24 ساعة",
      value: failedLogins.count,
      href: "/admin/logs?tab=logins&result=failed",
    },
  ];

  return (
    <>
      <PageTitle title="نظرة عامة" />
      <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="relative flex flex-col-reverse justify-end bg-surface p-5 last:sm:max-xl:col-span-2 hover:bg-raised"
          >
            <dt className="text-sm text-muted">
              <Link href={stat.href} className="after:absolute after:inset-0">
                {stat.label}
              </Link>
            </dt>
            <dd className="text-3xl font-extrabold">{stat.value ?? 0}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-extrabold">آخر الطلبات</h2>
        <Link href="/admin/orders" className="text-sm font-bold text-link hover:underline">
          كل الطلبات
        </Link>
      </div>
      {latest.data.length > 0 ? <OrderRows orders={latest.data} /> : <Empty>لم يصل أي طلب بعد.</Empty>}
    </>
  );
}

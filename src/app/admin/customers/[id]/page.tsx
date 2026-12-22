import { notFound } from "next/navigation";
import { setCustomerBlocked } from "@/actions/admin";
import { CustomerEditor } from "@/components/admin-forms";
import { Empty, PageTitle } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { LoginLogList } from "@/components/log-lists";
import { OrderRows } from "@/components/order-rows";
import { formatDate } from "@/lib/format";
import { roleLabel } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { isUuid } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "بيانات العميل" });

export default async function AdminCustomer({ params }: PageProps<"/admin/customers/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const [{ data: customer }, { data: orders }, { data: logins }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).maybeSingle().throwOnError(),
    supabase
      .from("orders")
      .select("*")
      .eq("customer_id", id)
      .order("created_at", { ascending: false })
      .throwOnError(),
    supabase
      .from("login_logs")
      .select("*")
      .eq("user_id", id)
      .order("id", { ascending: false })
      .limit(10)
      .throwOnError(),
  ]);
  if (!customer) notFound();

  return (
    <>
      <PageTitle
        title={customer.full_name || customer.email}
        back={{ href: "/admin/customers", label: "العملاء" }}
      >
        {customer.is_blocked && (
          <span data-tone="danger" className="badge">
            محظور
          </span>
        )}
      </PageTitle>

      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        <section className="panel p-5 sm:p-6">
          <CustomerEditor customer={customer} />
        </section>
        <section className="panel space-y-5 p-5 sm:p-6">
          <dl className="space-y-3">
            {[
              { label: "البريد", value: <bdi>{customer.email}</bdi> },
              { label: "الدور", value: roleLabel(customer.role) },
              { label: "انضم في", value: formatDate(customer.created_at) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0 font-bold break-all">{value}</dd>
              </div>
            ))}
          </dl>
          {customer.role === "admin" ? (
            <p className="text-sm text-muted">
              دور الأدمن يُمنح ويُسحب من SQL Editor في Supabase فقط، ولا يمكن حظر الأدمن من هنا.
            </p>
          ) : customer.is_blocked ? (
            <ConfirmButton
              action={setCustomerBlocked.bind(null, customer.id, false)}
              title="إلغاء حظر العميل؟"
              description="يستطيع العميل تسجيل الدخول وإرسال الطلبات من جديد."
              confirm="إلغاء الحظر"
              className="btn-quiet"
            >
              إلغاء الحظر
            </ConfirmButton>
          ) : (
            <ConfirmButton
              action={setCustomerBlocked.bind(null, customer.id, true)}
              title="حظر هذا العميل؟"
              description="لن يستطيع تسجيل الدخول أو إرسال طلبات. تبقى بياناته وطلباته محفوظة، ويمكنك إلغاء الحظر لاحقاً."
              confirm="حظر العميل"
            >
              حظر العميل
            </ConfirmButton>
          )}
        </section>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-extrabold">الطلبات</h2>
        {orders.length > 0 ? <OrderRows orders={orders} /> : <Empty>لم يرسل هذا العميل أي طلب.</Empty>}
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-extrabold">آخر محاولات الدخول</h2>
        {logins.length > 0 ? <LoginLogList logs={logins} /> : <Empty>لا توجد محاولات دخول مسجلة.</Empty>}
      </section>
    </>
  );
}

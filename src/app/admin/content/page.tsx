import Link from "next/link";
import { deleteItem, setItemActive } from "@/actions/admin";
import { ImageEditor, TextsEditor } from "@/components/admin-forms";
import { Empty, PageTitle, Tabs } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { SubmitButton } from "@/components/form";
import { SiteImage } from "@/components/site-image";
import type { ContentRow, ContentType } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { CONTENT_LABEL, SECTION } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { param, type SearchParams } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "محتوى الموقع" });

const TABS: { value: ContentType; label: string }[] = [
  { value: "text", label: "النصوص" },
  { value: "image", label: "الصور" },
  { value: "template", label: "القوالب" },
  { value: "service", label: "الخدمات" },
  { value: "step", label: "الخطوات" },
];

export default async function AdminContent({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const requested = param((await searchParams).tab);
  const tab = TABS.find(({ value }) => value === requested)?.value ?? "text";
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("site_content")
    .select("*")
    .eq("type", tab)
    .order("sort_order")
    .order("created_at")
    .throwOnError();
  const isList = tab !== "text" && tab !== "image";

  return (
    <>
      <PageTitle title="محتوى الموقع">
        {isList && (
          <Link href={`/admin/content/new?type=${tab}`} className="btn btn-primary">
            إضافة {CONTENT_LABEL[tab]}
          </Link>
        )}
      </PageTitle>
      <Tabs
        label="نوع المحتوى"
        current={tab}
        items={TABS.map((item) => ({ ...item, href: `/admin/content?tab=${item.value}` }))}
      />

      {tab === "text" && (
        <div className="gap-6 *:mb-6 *:break-inside-avoid xl:columns-2">
          {Object.entries(SECTION).map(([section, title]) => {
            const texts = rows.filter((row) => row.section === section);
            return (
              texts.length > 0 && <TextsEditor key={section} section={section} title={title} rows={texts} />
            );
          })}
        </div>
      )}
      {tab === "image" && (
        <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
          {rows.map((row) => (
            <ImageEditor key={row.id} row={row} />
          ))}
        </div>
      )}
      {isList &&
        (rows.length > 0 ? (
          <ul className="panel divide-y divide-line overflow-hidden">
            {rows.map((row) => (
              <ItemRow key={row.id} row={row} />
            ))}
          </ul>
        ) : (
          <Empty>لا يوجد شيء هنا بعد، والقسم مخفي في الموقع.</Empty>
        ))}
    </>
  );
}

function ItemRow({ row }: { row: ContentRow }) {
  return (
    <li className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
      {row.type === "template" && (
        <div className="relative aspect-3/2 w-24 shrink-0 overflow-hidden rounded-lg bg-raised">
          {row.image_url && (
            <SiteImage src={row.image_url} alt="" fill sizes="96px" className="object-cover" />
          )}
        </div>
      )}
      <div className="min-w-0 grow basis-56">
        <p className="flex flex-wrap items-center gap-2 font-bold">
          {row.title}
          {!row.is_active && (
            <span data-tone="cancelled" className="badge">
              مخفي
            </span>
          )}
        </p>
        <p className="truncate text-sm text-muted">
          {[row.category, row.price !== null && formatPrice(row.price)].filter(Boolean).join(" · ") ||
            row.body}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={`/admin/content/${row.id}`} className="btn btn-quiet">
          تعديل
        </Link>
        <form action={setItemActive.bind(null, row.id, !row.is_active)}>
          <SubmitButton className="btn-quiet">{row.is_active ? "إخفاء" : "إظهار"}</SubmitButton>
        </form>
        <ConfirmButton
          action={deleteItem.bind(null, row.id)}
          title={`حذف «${row.title}»؟`}
          description="يختفي من الموقع ولا يمكن استرجاعه. الطلبات السابقة عليه لا تتأثر. إذا أردت إبعاده مؤقتاً فاستخدم «إخفاء»."
          confirm="حذف"
        >
          حذف
        </ConfirmButton>
      </div>
    </li>
  );
}

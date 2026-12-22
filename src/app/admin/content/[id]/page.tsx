import { notFound } from "next/navigation";
import { ItemEditor } from "@/components/admin-forms";
import { PageTitle } from "@/components/admin-ui";
import { getCategories } from "@/lib/categories";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { createClient } from "@/lib/supabase";
import { isUuid } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "تعديل محتوى" });

export default async function EditItem({ params }: PageProps<"/admin/content/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const supabase = await createClient();
  const { data: item } = await supabase
    .from("site_content")
    .select("*")
    .eq("id", id)
    .in("type", ["service", "template", "step"])
    .maybeSingle()
    .throwOnError();
  if (!item) notFound();

  return (
    <>
      <PageTitle
        title={`تعديل «${item.title}»`}
        back={{ href: `/admin/content?tab=${item.type}`, label: "محتوى الموقع" }}
      />
      <ItemEditor type={item.type} item={item} categories={await getCategories()} />
    </>
  );
}

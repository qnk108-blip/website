import { notFound } from "next/navigation";
import { ItemEditor } from "@/components/admin-forms";
import { PageTitle } from "@/components/admin-ui";
import { getCategories } from "@/lib/categories";
import { CONTENT_LABEL } from "@/lib/labels";
import { adminMetadata, requireAdmin } from "@/lib/session";
import { param, type SearchParams } from "@/lib/url";

export const generateMetadata = adminMetadata({ title: "إضافة محتوى" });

export default async function NewItem({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const type = param((await searchParams).type);
  if (type !== "service" && type !== "template" && type !== "step") notFound();
  return (
    <>
      <PageTitle
        title={`إضافة ${CONTENT_LABEL[type]}`}
        back={{ href: `/admin/content?tab=${type}`, label: "محتوى الموقع" }}
      />
      <ItemEditor type={type} categories={await getCategories()} />
    </>
  );
}

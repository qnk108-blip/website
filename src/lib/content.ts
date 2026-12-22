import "server-only";
import { cache } from "react";
import type { ContentRow, ContentType } from "./db";
import { createAnonClient } from "./supabase";

export type ContentItem = Pick<
  ContentRow,
  "id" | "key" | "type" | "title" | "body" | "image_url" | "link_url" | "category" | "price"
>;

/**
 * محتوى الموقع المنشور. يُقرأ من قاعدة البيانات في كل طلب بلا تخزين مؤقت،
 * فيظهر أي تعديل من لوحة التحكم فوراً.
 */
export const getSiteContent = cache(async () => {
  const { data, error } = await createAnonClient()
    .from("site_content")
    .select("id, key, type, title, body, image_url, link_url, category, price")
    .eq("is_active", true)
    .order("sort_order")
    .order("created_at");
  if (error) throw new Error(`site_content: ${error.message}`);

  const ofType = (type: ContentType): ContentItem[] => data.filter((item) => item.type === type);
  return {
    text: Object.fromEntries(ofType("text").map((item) => [item.key, item.body])),
    image: Object.fromEntries(ofType("image").map((item) => [item.key, item.image_url])),
    services: ofType("service"),
    templates: ofType("template"),
    steps: ofType("step"),
  };
});

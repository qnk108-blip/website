import "server-only";
import { createClient } from "./supabase";

/** تصنيفات القوالب المستخدمة حالياً، لاقتراحها في نموذج القالب. */
export async function getCategories(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_content")
    .select("category")
    .eq("type", "template")
    .neq("category", "")
    .throwOnError();
  return [...new Set(data.map((row) => row.category))].sort((a, b) => a.localeCompare(b, "ar"));
}

/**
 * شرط بحث لـ PostgREST: أي عمود من الأعمدة يحتوي النص.
 * الفواصل والأقواس والاقتباس تغيّر معنى الشرط، فتُستبدل بـ _ (أي حرف واحد).
 */
export function anyContains(columns: string[], text: string): string {
  const pattern = `%${text.replace(/[,()"\\]/g, "_")}%`;
  return columns.map((column) => `${column}.ilike.${pattern}`).join(",");
}

export const PAGE_SIZE = 25;

/** رقم الصفحة من الرابط، ونطاق الصفوف المقابل له. */
export function pageRange(value: string): { page: number; from: number; to: number } {
  const page = Math.max(1, Math.trunc(Number(value)) || 1);
  const from = (page - 1) * PAGE_SIZE;
  return { page, from, to: from + PAGE_SIZE - 1 };
}

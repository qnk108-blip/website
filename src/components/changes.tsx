import { displayValue, FIELD } from "@/lib/labels";
import type { Json } from "@/lib/database.types";

const isRecord = (value: unknown): value is Record<string, Json> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** حقول لا تفيد قارئ السجل عند إضافة سجل أو حذفه. */
const INTERNAL = new Set(["id", "key", "label", "section", "content_id", "customer_id", "created_at"]);

/** القيمة قبل وبعد لكل حقل. في الإضافة لا توجد قيمة قبل، وفي الحذف لا توجد قيمة بعد. */
export function Changes({ before, after }: { before: Json | null; after: Json | null }) {
  const old = isRecord(before) ? before : null;
  const current = isRecord(after) ? after : null;
  const updated = old && current;
  const fields = Object.keys(current ?? old ?? {}).filter(
    (field) =>
      updated ||
      (!INTERNAL.has(field) && (current ?? old)![field] !== "" && (current ?? old)![field] !== null),
  );
  if (fields.length === 0) return null;

  return (
    <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[9rem_1fr]">
      {fields.map((field) => (
        <div key={field} className="contents">
          <dt className="text-muted">{FIELD[field] ?? field}</dt>
          <dd className="min-w-0 break-words whitespace-pre-line max-sm:mb-1">
            {updated ? (
              <>
                <del className="text-danger decoration-danger/50">
                  <bdi>{displayValue(field, old[field])}</bdi>
                </del>
                <span aria-hidden className="mx-2 text-muted">
                  ←
                </span>
                <ins className="text-success no-underline">
                  <bdi>{displayValue(field, current[field])}</bdi>
                </ins>
              </>
            ) : (
              <bdi>{displayValue(field, (current ?? old)![field])}</bdi>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

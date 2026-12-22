import type { OrderHistory, OrderStatus } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/labels";

const STAGES: OrderStatus[] = ["pending", "reviewing", "in_progress", "completed"];

/** مراحل الطلب كمسار دائرة، مع تاريخ آخر وصول لكل مرحلة من order_history. */
export function OrderProgress({ status, history }: { status: OrderStatus; history: OrderHistory[] }) {
  const reachedAt = (stage: OrderStatus) =>
    history.findLast((entry) => entry.new_status === stage && entry.old_status !== stage)?.created_at;

  if (status === "cancelled") {
    const date = reachedAt("cancelled");
    return <p className="text-sm text-muted">أُلغي هذا الطلب{date && ` بتاريخ ${formatDate(date)}`}.</p>;
  }

  const current = STAGES.indexOf(status);
  return (
    <ol className="trace">
      {STAGES.map((stage, index) => {
        const done = index <= current;
        const date = done && reachedAt(stage);
        return (
          <li
            key={stage}
            aria-current={index === current ? "step" : undefined}
            className={
              done
                ? index < current
                  ? "[--node:var(--link)]"
                  : "[--node:var(--link)] [--wire:var(--line)]"
                : "text-muted [--node:var(--line)]"
            }
          >
            <p className={index === current ? "font-extrabold" : "font-bold"}>{ORDER_STATUS[stage]}</p>
            {date && <p className="text-sm text-muted">{formatDate(date)}</p>}
          </li>
        );
      })}
    </ol>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span data-tone={status} className="badge">
      {ORDER_STATUS[status]}
    </span>
  );
}

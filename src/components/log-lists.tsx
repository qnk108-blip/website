import Link from "next/link";
import type { Json } from "@/lib/database.types";
import type { AuditLog, LoginLog, OrderHistory } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { ACTION, CHANGED_BY, LOGIN_METHOD, loginFailure, ORDER_STATUS, TABLE } from "@/lib/labels";
import { Changes } from "./changes";

const list = "panel divide-y divide-line overflow-hidden";
const row = "px-4 py-4 sm:px-5";

export function LoginLogList({ logs }: { logs: LoginLog[] }) {
  return (
    <ul className={list}>
      {logs.map((log) => (
        <li key={log.id} className={`${row} flex flex-wrap items-start justify-between gap-x-6 gap-y-2`}>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span data-tone={log.success ? "completed" : "danger"} className="badge">
                {log.success ? "ناجح" : "فاشل"}
              </span>
              <bdi className="font-bold break-all">{log.email}</bdi>
            </p>
            <p className="mt-1.5 text-sm text-muted">
              {log.success
                ? `عبر ${LOGIN_METHOD[log.method] ?? log.method}`
                : loginFailure(log.failure_reason)}
            </p>
          </div>
          <div className="text-sm text-muted sm:text-end">
            <p>{formatDateTime(log.created_at)}</p>
            <p>
              <bdi>{log.device || "جهاز غير معروف"}</bdi>
            </p>
            <p>
              <bdi>IP: {log.ip}</bdi>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function AuditLogList({ logs }: { logs: AuditLog[] }) {
  return (
    <ul className={list}>
      {logs.map((log) => (
        <li key={log.id} className={row}>
          <Heading
            action={log.action}
            title={
              <>
                {TABLE[log.table_name] ?? log.table_name}: <bdi>{log.record_label || log.record_id}</bdi>
              </>
            }
            by={<bdi>{log.actor_email}</bdi>}
            at={log.created_at}
          />
          <Changes before={log.old_value} after={log.new_value} />
        </li>
      ))}
    </ul>
  );
}

/** changes: {"status": {"old": "pending", "new": "completed"}} */
function split(changes: Json): { before: Json; after: Json } {
  const entries = Object.entries(changes as Record<string, { old: Json; new: Json }>);
  return {
    before: Object.fromEntries(entries.map(([field, value]) => [field, value.old])),
    after: Object.fromEntries(entries.map(([field, value]) => [field, value.new])),
  };
}

export function OrderHistoryList({ history, link = true }: { history: OrderHistory[]; link?: boolean }) {
  return (
    <ul className={list}>
      {history.map((entry) => {
        const { before, after } = split(entry.changes);
        return (
          <li key={entry.id} className={row}>
            <Heading
              action={entry.action}
              title={
                link && entry.action !== "deleted" ? (
                  <Link href={`/admin/orders/${entry.order_id}`} className="hover:text-link">
                    طلب رقم {entry.order_number}
                  </Link>
                ) : (
                  `طلب رقم ${entry.order_number}`
                )
              }
              by={CHANGED_BY[entry.changed_by_role] ?? entry.changed_by_role}
              at={entry.created_at}
            />
            {entry.action === "updated" ? (
              <Changes before={before} after={after} />
            ) : (
              <p className="mt-2 text-sm text-muted">
                الحالة: {ORDER_STATUS[(entry.new_status ?? entry.old_status)!]}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Heading({
  action,
  title,
  by,
  at,
}: {
  action: string;
  title: React.ReactNode;
  by: React.ReactNode;
  at: string;
}) {
  const tone = action.startsWith("delete")
    ? "danger"
    : action === "insert" || action === "created"
      ? "completed"
      : "reviewing";
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
      <p className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-bold">
        <span data-tone={tone} className="badge">
          {ACTION[action] ?? action}
        </span>
        <span className="min-w-0 break-words">{title}</span>
      </p>
      <p className="text-sm text-muted">
        {by} · {formatDateTime(at)}
      </p>
    </div>
  );
}

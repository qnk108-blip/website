import Link from "next/link";
import type { Order } from "@/lib/db";
import { formatDateTime, formatPrice } from "@/lib/format";
import { StatusBadge } from "./order-progress";

/** قائمة طلبات في لوحة التحكم. كل صف رابط إلى صفحة الطلب. */
export function OrderRows({ orders }: { orders: Order[] }) {
  return (
    <ul className="panel divide-y divide-line overflow-hidden">
      {orders.map((order) => (
        <li key={order.id}>
          <Link
            href={`/admin/orders/${order.id}`}
            className="grid gap-x-6 gap-y-1 px-4 py-3.5 hover:bg-raised sm:grid-cols-[1fr_auto] sm:px-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] xl:items-center"
          >
            <span className="min-w-0">
              <span className="block truncate font-bold">
                <span className="text-muted">#{order.order_number}</span> {order.item_title}
              </span>
              <span className="block truncate text-sm text-muted">
                {formatDateTime(order.created_at)}
                {order.price !== null && (
                  <>
                    {" · "}
                    {formatPrice(order.price)}
                  </>
                )}
              </span>
            </span>
            <span className="min-w-0 text-sm sm:row-start-2 xl:row-start-auto">
              <span className="block truncate">{order.customer_name || "بلا اسم"}</span>
              <span className="block truncate text-muted">
                <bdi>{order.customer_email}</bdi>
              </span>
            </span>
            <span className="max-sm:mt-1 sm:col-start-2 sm:row-start-1 xl:col-start-auto xl:row-start-auto xl:w-36 xl:text-end">
              <StatusBadge status={order.status} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

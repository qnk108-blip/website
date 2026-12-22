import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { PAGE_SIZE } from "@/lib/admin-query";

export function PageTitle({
  title,
  back,
  children,
}: {
  title: string;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="mb-2 inline-block text-sm font-bold text-link hover:underline">
          → {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function Tabs({
  label,
  current,
  items,
}: {
  label: string;
  current: string;
  items: { value: string; label: string; href: string }[];
}) {
  return (
    <nav aria-label={label} className="mb-5 flex gap-2 overflow-x-auto pb-1">
      {items.map((item) => (
        <Link
          key={item.value}
          href={item.href}
          aria-current={item.value === current ? "page" : undefined}
          className="flex min-h-10 shrink-0 items-center rounded-full border border-line px-4 text-sm font-bold text-muted hover:bg-raised aria-[current=page]:border-action aria-[current=page]:bg-action aria-[current=page]:text-white"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function SearchBar({
  action,
  label,
  value,
  keep = {},
}: {
  action: string;
  label: string;
  value: string;
  /** متغيرات الرابط التي يجب أن تبقى بعد البحث، مثل التبويب الحالي. */
  keep?: Record<string, string>;
}) {
  return (
    <Form action={action} role="search" className="mb-5 flex max-w-xl gap-2">
      {Object.entries(keep).map(
        ([name, current]) => current && <input key={name} type="hidden" name={name} value={current} />,
      )}
      <input
        key={value}
        type="search"
        name="q"
        defaultValue={value}
        aria-label={label}
        placeholder={label}
        className="field"
      />
      <button type="submit" className="btn btn-quiet">
        بحث
      </button>
    </Form>
  );
}

export function Pagination({
  path,
  params,
  page,
  total,
}: {
  path: string;
  params: Record<string, string>;
  page: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages === 1) return null;
  const href = (target: number) =>
    `${path}?${new URLSearchParams([
      ...Object.entries(params).filter(([, value]) => value),
      ["page", String(target)],
    ])}`;
  return (
    <nav aria-label="الصفحات" className="mt-5 flex items-center justify-between gap-4 text-sm">
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn btn-quiet">
          السابق
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted">
        صفحة {page} من {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className="btn btn-quiet">
          التالي
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="panel p-10 text-center text-muted">{children}</p>;
}

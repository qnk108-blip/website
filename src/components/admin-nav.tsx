"use client";

import { ClipboardList, House, LayoutTemplate, ScrollText, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "نظرة عامة", icon: House },
  { href: "/admin/orders", label: "الطلبات", icon: ClipboardList },
  { href: "/admin/customers", label: "العملاء", icon: Users },
  { href: "/admin/content", label: "المحتوى", icon: LayoutTemplate },
  { href: "/admin/logs", label: "السجلات", icon: ScrollText },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="أقسام لوحة التحكم"
      className="grid grid-cols-5 gap-1 px-2 pb-2 max-lg:col-span-2 lg:flex lg:flex-col lg:p-3"
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-11 flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-bold text-muted hover:bg-raised hover:text-fg aria-[current=page]:bg-action/18 aria-[current=page]:text-link sm:text-sm lg:flex-row lg:gap-3 lg:px-4"
          >
            <Icon aria-hidden className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

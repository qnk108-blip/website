"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";

export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="ms-auto sm:ms-0 lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-lg hover:bg-raised"
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <nav
        id={id}
        aria-label="القائمة"
        hidden={!open}
        onClick={(event) => (event.target as HTMLElement).closest("a") && setOpen(false)}
        className="absolute inset-x-0 top-full border-b border-line bg-page p-4 shadow-2xl shadow-black/50"
      >
        <div className="flex flex-col">{children}</div>
      </nav>
    </div>
  );
}

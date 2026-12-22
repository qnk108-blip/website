"use client";

import { Search } from "lucide-react";
import { Fragment, useId, useState, type ReactNode } from "react";

type Card = { id: string; category: string; searchText: string; node: ReactNode };

/** يوحّد أشكال الألف والهاء والياء ويحذف التشكيل، فيجد البحث «الكتروني» داخل «إلكتروني». */
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

export function TemplateBrowser({ cards }: { cards: Card[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const searchId = useId();
  const categories = [...new Set(cards.map((card) => card.category).filter(Boolean))];
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const visible = cards.filter(
    (card) =>
      (!category || card.category === category) &&
      words.every((word) => normalize(card.searchText).includes(word)),
  );

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative lg:w-80">
          <label htmlFor={searchId} className="sr-only">
            ابحث في القوالب
          </label>
          <Search aria-hidden className="absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-muted" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث: متجر، مدونة، شركة…"
            className="field bg-surface ps-11"
          />
        </div>
        <div role="group" aria-label="تصنيفات القوالب" className="flex flex-wrap gap-2">
          {["", ...categories].map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className="min-h-10 rounded-full border border-line bg-surface px-4 text-sm font-bold text-muted hover:bg-raised aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-white"
            >
              {name || "الكل"}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {visible.length} من {cards.length} قالب
      </p>
      {visible.length > 0 ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((card) => (
            <Fragment key={card.id}>{card.node}</Fragment>
          ))}
        </ul>
      ) : (
        <p className="panel mt-8 p-10 text-center text-muted">
          لا توجد قوالب مطابقة لبحثك. جرّب كلمة أخرى أو اختر «الكل».
        </p>
      )}
    </>
  );
}

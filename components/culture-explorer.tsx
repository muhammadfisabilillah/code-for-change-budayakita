"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { CultureCard } from "@/components/culture-card";
import { T } from "@/components/ui/T";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { CultureType, CultureWithMeta } from "@/lib/types";

type Filter = "All" | CultureType;

const FILTERS: Filter[] = ["All", "Food", "Dance", "Art", "Language"];

const FILTER_LABELS: Record<Filter, { en: string; id: string }> = {
  All: { en: "All", id: "Semua" },
  Food: { en: "Food", id: "Makanan" },
  Dance: { en: "Dance", id: "Tarian" },
  Art: { en: "Art", id: "Seni" },
  Language: { en: "Language", id: "Bahasa" },
};

export function CultureExplorer({ cultures }: { cultures: CultureWithMeta[] }) {
  const { language } = useLanguage();
  const [filter, setFilter] = React.useState<Filter>("All");
  const [query, setQuery] = React.useState("");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return cultures.filter((culture) => {
      const matchesType = filter === "All" || culture.type === filter;
      const matchesQuery =
        q.length === 0 ||
        culture.name.toLowerCase().includes(q) ||
        culture.detail_desc.toLowerCase().includes(q) ||
        (culture.country?.name.toLowerCase().includes(q) ?? false);
      return matchesType && matchesQuery;
    });
  }, [cultures, filter, query]);

  return (
    <section aria-labelledby="cultures-heading" className="container py-10">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="cultures-heading" className="text-2xl font-bold tracking-tight">
              <T en="Explore cultures" id="Jelajahi budaya" />
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {visible.length}{" "}
              {language === "id"
                ? "tradisi"
                : visible.length === 1
                  ? "tradition"
                  : "traditions"}{" "}
              untuk dieksplorasi
            </p>
          </div>

          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">
              <T en="Search cultures" id="Cari budaya" />
            </span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                language === "id" ? "Cari budaya atau negara…" : "Search cultures or countries…"
              }
              className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </label>
        </div>

        <div
          role="group"
          aria-label="Filter cultures by type"
          className="flex flex-wrap gap-2"
        >
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item)}
                className={cn(
                  "h-10 rounded-full border px-4 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background text-foreground hover:bg-muted",
                )}
              >
                {language === "id" ? FILTER_LABELS[item].id : FILTER_LABELS[item].en}
              </button>
            );
          })}
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((culture) => (
            <CultureCard key={culture.id} culture={culture} />
          ))}
        </div>
      ) : (
        <p
          role="status"
          className="mt-10 rounded-lg border border-dashed border-border p-10 text-center text-muted-foreground"
        >
          <T
            en="No cultures match your search. Try a different term or filter."
            id="Tidak ada budaya yang cocok dengan pencarian Anda. Coba kata kunci atau filter berbeda."
          />
        </p>
      )}
    </section>
  );
}
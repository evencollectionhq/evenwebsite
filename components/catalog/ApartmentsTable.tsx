"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type ApartmentRow = {
  slug: string;
  title: string;
  location: string;
  resort: string;
  guests: number;
  bedrooms: number;
  size: number;
  price: number | null;
  priceLabel: string;
  source: string;
};

type SortKey = "title" | "resort" | "guests" | "bedrooms" | "size" | "price";

const COLS: { key: SortKey; label: string; num?: boolean }[] = [
  { key: "title", label: "Apartment" },
  { key: "resort", label: "Location" },
  { key: "guests", label: "Guests", num: true },
  { key: "bedrooms", label: "Bedrooms", num: true },
  { key: "size", label: "Size", num: true },
  { key: "price", label: "From / week", num: true },
];

const eur = (n: number | null, label: string) => (n ? `€${n.toLocaleString("en-US")}` : label);

export function ApartmentsTable({ rows }: { rows: ApartmentRow[] }) {
  const [q, setQ] = useState("");
  const [resort, setResort] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "price", dir: -1 });

  const resorts = useMemo(() => [...new Set(rows.map((r) => r.resort))].sort((a, b) => a.localeCompare(b)), [rows]);

  const view = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = rows.filter(
      (r) => (!resort || r.resort === resort) && (!needle || `${r.title} ${r.location}`.toLowerCase().includes(needle)),
    );
    const { key, dir } = sort;
    return out.sort((a, b) => {
      const x = a[key] ?? -1;
      const y = b[key] ?? -1;
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir;
    });
  }, [rows, q, resort, sort]);

  const toggle = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: key === "price" ? -1 : 1 }));
  const arrow = (key: SortKey) => (sort.key === key ? (sort.dir === 1 ? " ↑" : " ↓") : "");
  const href = (r: ApartmentRow) => `/winter/stay/apartments/${r.slug}`;

  if (!rows.length) {
    return (
      <p className="mt-10 text-[14px] text-[var(--color-text-muted)]">
        Apartments are temporarily unavailable from our partner. Please check back shortly or contact our concierge.
      </p>
    );
  }

  return (
    <>
      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search apartments"
          aria-label="Search apartments"
          className="luxury-input w-full sm:max-w-xs"
        />
        <select value={resort} onChange={(e) => setResort(e.target.value)} aria-label="Location" className="luxury-input w-full sm:w-56">
          <option value="">All locations ({rows.length})</option>
          {resorts.map((r) => (
            <option key={r} value={r}>
              {r} ({rows.filter((x) => x.resort === r).length})
            </option>
          ))}
        </select>
        <p className="sm:ml-auto self-center text-[12px] tracking-[0.14em] uppercase text-[var(--color-text-muted)]">
          {view.length} results
        </p>
      </div>

      {/* Desktop / tablet: sortable table */}
      <div className="hidden md:block mt-6 overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="border-b border-[var(--color-border-strong,#cfd4da)]">
              {COLS.map((c) => (
                <th key={c.key} scope="col" className={`py-3 pr-4 font-medium ${c.num ? "text-right" : "text-left"}`}>
                  <button
                    type="button"
                    onClick={() => toggle(c.key)}
                    className="text-[10px] tracking-[0.18em] uppercase text-[var(--color-text-muted)]"
                    aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                  >
                    {c.label}
                    {arrow(c.key)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.slug} className="border-b border-[var(--color-border,#e5e7eb)] hover:bg-[var(--color-bg-accent,#f5f3ef)] transition-colors">
                <td className="py-3 pr-4">
                  <Link href={href(r)} className="text-[var(--color-text-primary)]">{r.title}</Link>
                </td>
                <td className="pr-4 text-[var(--color-text-muted)]">{r.location}</td>
                <td className="pr-4 text-right tabular-nums">{r.guests || "–"}</td>
                <td className="pr-4 text-right tabular-nums">{r.bedrooms || "–"}</td>
                <td className="pr-4 text-right tabular-nums">{r.size ? `${r.size} m²` : "–"}</td>
                <td className="pr-4 text-right tabular-nums whitespace-nowrap">{eur(r.price, r.priceLabel)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked rows */}
      <ul className="md:hidden mt-6 divide-y divide-[var(--color-border,#e5e7eb)] border-y border-[var(--color-border,#e5e7eb)]">
        {view.map((r) => (
          <li key={r.slug}>
            <Link href={href(r)} className="flex items-start justify-between gap-4 py-4">
              <span className="min-w-0">
                <span className="block text-[15px] text-[var(--color-text-primary)]">{r.title}</span>
                <span className="block text-[12px] text-[var(--color-text-muted)] mt-1">
                  {r.location} · {r.guests} guests · {r.bedrooms} bd{r.size ? ` · ${r.size} m²` : ""}
                </span>
              </span>
              <span className="shrink-0 text-[14px] tabular-nums">{eur(r.price, r.priceLabel)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

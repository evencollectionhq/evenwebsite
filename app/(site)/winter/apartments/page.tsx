import type { Metadata } from "next";
import { getMergedWinterStays } from "@/lib/getCatalog";
import { ApartmentsTable, type ApartmentRow } from "@/components/catalog/ApartmentsTable";
import { parseWeeklyPrice } from "@/lib/cimalpes/catalogFilters";

export const metadata: Metadata = {
  title: "All apartments",
  description: "Every winter apartment from our partner catalogue, across all destinations and prices.",
};

export const revalidate = 3600;

export default async function ApartmentsListPage() {
  const stays = await getMergedWinterStays();
  const rows: ApartmentRow[] = stays.apartments.map((p) => ({
    slug: p.slug,
    title: p.title,
    location: p.location.replace(/, France$/, ""),
    // Filter by resort: every Courchevel village groups under "Courchevel".
    resort: p.location.replace(/\s+\d{3,4}$/, "").trim(),
    guests: p.guests,
    bedrooms: p.bedrooms,
    size: p.size,
    price: parseWeeklyPrice(p.price),
    priceLabel: p.price,
    source: p.source,
  }));

  return (
    <section className="bg-white pt-28 pb-20 lg:pt-32">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-12">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[var(--color-text-muted)]">Winter · Stay</p>
        <h1 className="font-editorial text-[30px] sm:text-[38px] leading-tight text-[var(--color-text-primary)] mt-2">
          All apartments
        </h1>
        <p className="text-[14px] text-[var(--color-text-muted)] mt-2 max-w-2xl">
          {rows.length} apartments across every destination, live from our partner catalogue.
        </p>
        <ApartmentsTable rows={rows} />
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { isAdmin } from "@/lib/adminAuth";
import { listAll } from "@/lib/adminProperties";
import { AdminLogin, PropertyAdmin } from "@/components/admin/PropertyAdmin";

export const metadata: Metadata = {
  title: "Properties admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
  if (!(await isAdmin())) return <AdminLogin />;

  let rows: Awaited<ReturnType<typeof listAll>> = [];
  let error: string | undefined;
  try {
    rows = await listAll();
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not load properties.";
  }
  // `published` only exists once the 2026-10-09 migration has been run in Supabase.
  const migrated = rows.length === 0 || rows.every((r) => "published" in r);

  return <PropertyAdmin initial={rows} loadError={error} migrated={migrated} />;
}

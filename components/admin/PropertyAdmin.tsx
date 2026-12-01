"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { VillaRow } from "@/lib/ownProperties";

type Row = VillaRow & { category: "chalets" | "apartments" | "villas" };

const label = "block text-[10px] tracking-[0.18em] uppercase text-[var(--color-text-muted)] mb-1.5 font-medium";
const field =
  "w-full bg-white border border-[var(--color-border-strong,#cfd4da)] rounded-[2px] px-3 py-2 text-[14px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-text-primary)]";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-white pt-28 pb-24 lg:pt-32">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-12">{children}</div>
    </section>
  );
}

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
    else setError(((await res.json().catch(() => ({}))) as { error?: string }).error || "Sign-in failed.");
  }

  return (
    <Shell>
      <form onSubmit={submit} className="mx-auto max-w-sm">
        <h1 className="font-editorial text-[30px] text-[var(--color-text-primary)]">Properties admin</h1>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-2 mb-8">Sign in to manage EVEN&apos;s own properties.</p>
        <label className={label} htmlFor="pw">Password</label>
        <input id="pw" type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        {error && <p className="text-[13px] text-red-700 mt-3" role="alert">{error}</p>}
        <button type="submit" disabled={busy || !password} className="luxury-btn-primary w-full mt-6 disabled:opacity-50">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </Shell>
  );
}

const EMPTY: Partial<Row> = {
  name: "", location: "", season: "winter", category: "chalets", guests: 8, bedrooms: 4, price_from: 0,
  description: "", about: "", features: [], services: [], images: [], published: true, show_on_homepage: false, homepage_order: 0,
};

function PropertyForm({ initial, onDone, onCancel }: { initial: Partial<Row>; onDone: (msg: string) => void; onCancel: () => void }) {
  const editing = Boolean(initial.id);
  const [season, setSeason] = useState(initial.season || "winter");
  const [keep, setKeep] = useState<string[]>((initial.images as string[]) || []);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);

  function move(i: number, d: -1 | 1) {
    setKeep((k) => {
      const n = [...k];
      const j = i + d;
      if (j < 0 || j >= n.length) return k;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    fd.delete("images");
    files.forEach((f) => fd.append("images", f));
    fd.set("keepImages", JSON.stringify(keep));
    const res = await fetch(editing ? `/api/admin/properties/${encodeURIComponent(initial.id as string)}` : "/api/admin/properties", {
      method: editing ? "PATCH" : "POST",
      body: fd,
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string; migrated?: boolean };
    setBusy(false);
    if (!res.ok) return setError(json.error || "Save failed.");
    onDone(
      `${editing ? "Saved" : "Created"} “${fd.get("name")}”.` +
        (json.migrated === false ? " Note: run the Supabase migration so category and visibility are stored." : ""),
    );
  }

  return (
    <form onSubmit={submit} className="border border-[var(--color-border,#e5e7eb)] p-5 sm:p-8 mt-8" aria-busy={busy}>
      <h2 className="font-editorial text-[24px] text-[var(--color-text-primary)] mb-6">{editing ? `Edit ${initial.name}` : "New property"}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2"><label className={label}>Name *</label><input name="name" required defaultValue={initial.name} className={field} /></div>
        <div><label className={label}>Location *</label><input name="location" required defaultValue={initial.location} placeholder="Courchevel 1850" className={field} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label}>Season</label>
            <select name="season" value={season} onChange={(e) => setSeason(e.target.value as "winter" | "summer")} className={field}>
              <option value="winter">Winter</option><option value="summer">Summer</option>
            </select>
          </div>
          <div>
            <label className={label}>Type</label>
            {season === "summer" ? (
              <select name="category" value="villas" disabled className={field}><option value="villas">Villa</option></select>
            ) : (
              <select name="category" defaultValue={initial.category === "apartments" ? "apartments" : "chalets"} className={field}>
                <option value="chalets">Chalet</option><option value="apartments">Apartment</option>
              </select>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <div><label className={label}>Guests</label><input name="guests" type="number" min={1} defaultValue={initial.guests} className={field} /></div>
          <div><label className={label}>Bedrooms</label><input name="bedrooms" type="number" min={0} defaultValue={initial.bedrooms} className={field} /></div>
          <div><label className={label}>Price from (€ / week)</label><input name="price_from" type="number" min={0} step={100} defaultValue={Number(initial.price_from) || 0} className={field} /></div>
        </div>
        <div className="sm:col-span-2"><label className={label}>Description *</label><textarea name="description" required rows={3} defaultValue={initial.description} className={field} /></div>
        <div className="sm:col-span-2"><label className={label}>More about the property</label><textarea name="about" rows={3} defaultValue={initial.about || ""} className={field} /></div>
        <div><label className={label}>Key features (one per line)</label><textarea name="features" rows={5} defaultValue={(initial.features || []).join("\n")} className={field} /></div>
        <div><label className={label}>Services included (one per line, optional)</label><textarea name="services" rows={5} defaultValue={(initial.services || []).join("\n")} className={field} /></div>
      </div>

      <div className="mt-7">
        <p className={label}>Images (uploaded to Cloudinary · first image is the cover)</p>
        <div className="flex flex-wrap gap-3">
          {keep.map((u, i) => (
            <figure key={u} className="relative w-[128px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.replace("/image/upload/", "/image/upload/c_fill,w_256,h_192,f_auto,q_auto/")} alt="" className="w-[128px] h-[96px] object-cover bg-[var(--color-bg-accent)]" />
              <figcaption className="flex justify-between text-[11px] mt-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
                <button type="button" onClick={() => setKeep((k) => k.filter((x) => x !== u))} className="text-red-700">Remove</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === keep.length - 1} aria-label="Move later">→</button>
              </figcaption>
            </figure>
          ))}
          {previews.map((src, i) => (
            <figure key={src} className="relative w-[128px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="w-[128px] h-[96px] object-cover" />
              <figcaption className="flex justify-between text-[11px] mt-1">
                <span className="text-[var(--color-text-muted)]">New</span>
                <button type="button" onClick={() => setFiles((f) => f.filter((_, j) => j !== i))} className="text-red-700">Remove</button>
              </figcaption>
            </figure>
          ))}
        </div>
        <input type="file" accept="image/*" multiple className="mt-4 text-[13px]"
          onChange={(e) => { setFiles((f) => [...f, ...Array.from(e.target.files || [])]); e.target.value = ""; }} />
        <p className="text-[12px] text-[var(--color-text-muted)] mt-1">JPG, PNG or WebP, up to 10 MB each, 15 images max.</p>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3 mt-7 text-[14px]">
        <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={initial.published !== false} /> Published on website</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="show_on_homepage" defaultChecked={Boolean(initial.show_on_homepage)} /> Show on homepage</label>
        <label className="flex items-center gap-2">Order <input name="homepage_order" type="number" defaultValue={initial.homepage_order || 0} className={`${field} w-20`} /></label>
      </div>

      {error && <p className="text-[13px] text-red-700 mt-5" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-3 mt-8">
        <button type="submit" disabled={busy} className="luxury-btn-primary disabled:opacity-50">
          {busy ? (files.length ? "Uploading images…" : "Saving…") : editing ? "Save changes" : "Create property"}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className="luxury-btn-outline">Cancel</button>
      </div>
    </form>
  );
}

export function PropertyAdmin({ initial, loadError, migrated }: { initial: Row[]; loadError?: string; migrated: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Partial<Row> | null>(null);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function remove(row: Row) {
    if (!confirm(`Delete “${row.name}” and its Cloudinary images? This can't be undone.`)) return;
    setBusyId(row.id);
    const res = await fetch(`/api/admin/properties/${encodeURIComponent(row.id)}`, { method: "DELETE" });
    setBusyId("");
    setNotice(res.ok ? `Deleted “${row.name}”.` : ((await res.json().catch(() => ({}))) as { error?: string }).error || "Delete failed.");
    router.refresh();
  }

  async function signOut() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  const href = (r: Row) => `/${r.season}/stay/${r.category}/${r.slug}`;

  return (
    <Shell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-[32px] text-[var(--color-text-primary)]">Our properties</h1>
          <p className="text-[13px] text-[var(--color-text-muted)] mt-1">
            Stored in Supabase with images on Cloudinary. Partner properties come from the live API and aren&apos;t editable here.
          </p>
        </div>
        <div className="flex gap-3">
          {!editing && <button type="button" onClick={() => { setNotice(""); setEditing(EMPTY); }} className="luxury-btn-primary">Add property</button>}
          <button type="button" onClick={signOut} className="luxury-btn-outline">Sign out</button>
        </div>
      </div>

      {!migrated && (
        <p className="mt-6 border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          The Supabase migration hasn&apos;t been run yet, so the chalet/apartment type and “Published” setting can&apos;t be saved.
          Run <code>supabase/migrations/20261009_villas_category_published.sql</code> in the Supabase SQL editor.
        </p>
      )}
      {loadError && <p className="mt-6 text-[13px] text-red-700" role="alert">{loadError}</p>}
      {notice && <p className="mt-6 text-[13px] text-[var(--color-text-primary)]" role="status">{notice}</p>}

      {editing && (
        <PropertyForm
          key={editing.id || "new"}
          initial={editing}
          onCancel={() => setEditing(null)}
          onDone={(msg) => { setEditing(null); setNotice(msg); router.refresh(); }}
        />
      )}

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-[14px] min-w-[640px]">
          <thead>
            <tr className="text-left text-[10px] tracking-[0.18em] uppercase text-[var(--color-text-muted)] border-b border-[var(--color-border,#e5e7eb)]">
              <th className="py-3 pr-3 font-medium">Property</th><th className="pr-3 font-medium">Season / type</th>
              <th className="pr-3 font-medium">Price</th><th className="pr-3 font-medium">Images</th><th className="pr-3 font-medium">Status</th><th />
            </tr>
          </thead>
          <tbody>
            {initial.map((r) => (
              <tr key={r.id} className="border-b border-[var(--color-border,#e5e7eb)] align-middle">
                <td className="py-3 pr-3">
                  <a href={href(r)} target="_blank" rel="noreferrer" className="text-[var(--color-text-primary)] underline-offset-2 hover:underline">{r.name}</a>
                  <div className="text-[12px] text-[var(--color-text-muted)]">{r.location}</div>
                </td>
                <td className="pr-3 capitalize">{r.season} · {r.category}</td>
                <td className="pr-3">{Number(r.price_from) ? `€${Number(r.price_from).toLocaleString("en-US")}` : "On request"}</td>
                <td className="pr-3">{r.images?.length || 0}</td>
                <td className="pr-3">{r.published === false ? "Hidden" : "Published"}</td>
                <td className="py-3 text-right whitespace-nowrap">
                  <button type="button" onClick={() => { setNotice(""); setEditing(r); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="text-[12px] tracking-[0.14em] uppercase mr-4">Edit</button>
                  <button type="button" onClick={() => remove(r)} disabled={busyId === r.id} className="text-[12px] tracking-[0.14em] uppercase text-red-700">
                    {busyId === r.id ? "Deleting…" : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
            {!initial.length && !loadError && (
              <tr><td colSpan={6} className="py-10 text-center text-[var(--color-text-muted)]">No properties yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}

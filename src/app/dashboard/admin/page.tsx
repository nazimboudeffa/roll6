"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Download,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Table2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { gameCategories } from "@/lib/games";
import { tableLevels, tableStatusLabels } from "@/lib/table-options";
import { cn } from "@/lib/utils";

type TableRow = {
  _id: string;
  slug: string;
  title: string;
  game: string;
  category: string;
  date?: string | null;
  location: string;
  isOnline: boolean;
  isPrivate: boolean;
  maxPlayers: number;
  playersCount: number;
  level: string;
  status: string;
};

type Filters = {
  q: string;
  category: string;
  game: string;
  location: string;
  status: string;
  level: string;
  isOnline: string;
  isPrivate: string;
  dateFrom: string;
  dateTo: string;
  includePast: boolean;
};

const defaultFilters: Filters = {
  q: "",
  category: "all",
  game: "",
  location: "",
  status: "all",
  level: "all",
  isOnline: "all",
  isPrivate: "all",
  dateFrom: "",
  dateTo: "",
  includePast: false,
};

function buildQuery(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category && filters.category !== "all") params.set("category", filters.category);
  if (filters.game) params.set("game", filters.game);
  if (filters.location) params.set("location", filters.location);
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.level && filters.level !== "all") params.set("level", filters.level);
  if (filters.isOnline !== "all") params.set("isOnline", filters.isOnline);
  if (filters.isPrivate !== "all") params.set("isPrivate", filters.isPrivate);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.includePast) params.set("includePast", "true");
  return params.toString();
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

function StatusBadge({ status }: { status: string }) {
  const label = tableStatusLabels[status as keyof typeof tableStatusLabels] || status;
  const styles: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-gray-100 text-gray-700 border-gray-200",
    draft: "bg-amber-50 text-amber-700 border-amber-200",
  };
  const cls = styles[status] || "bg-gray-100 text-gray-700 border-gray-200";
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border", cls)}>
      {label}
    </span>
  );
}

export default function AdminTablesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [accessLoading, setAccessLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [tables, setTables] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const query = useMemo(() => buildQuery(filters), [filters]);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(`/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard/admin")}`);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) { setAuthorized(false); setAccessLoading(false); }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setAuthorized(Boolean(data.authorized));
          setIsSuperAdmin(Boolean(data.isSuperAdmin));
          setAccessLoading(false);
        }
      } catch {
        if (!cancelled) { setAuthorized(false); setAccessLoading(false); }
      }
    })();
    return () => { cancelled = true; };
  }, [session, status, router]);

  const fetchTables = useCallback(async () => {
    if (!authorized) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/tables?${query}`, { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setAuthorized(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Erreur de chargement.");
      setTables(data.tables || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setLoading(false);
    }
  }, [query, authorized]);

  useEffect(() => {
    if (authorized) fetchTables();
  }, [authorized, fetchTables]);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch(`/api/admin/export?${query}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Export impossible.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      a.href = url;
      a.download = match?.[1] || "roll6-tables.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setExporting(false);
    }
  }

  const activeFiltersCount = useMemo(() => {
    let n = 0;
    if (filters.q) n++;
    if (filters.category !== "all") n++;
    if (filters.game) n++;
    if (filters.location) n++;
    if (filters.status !== "all") n++;
    if (filters.level !== "all") n++;
    if (filters.isOnline !== "all") n++;
    if (filters.isPrivate !== "all") n++;
    if (filters.dateFrom) n++;
    if (filters.dateTo) n++;
    if (filters.includePast) n++;
    return n;
  }, [filters]);

  const gameOptions = useMemo(() => {
    const set = new Set<string>();
    for (const t of tables) if (t.game) set.add(t.game);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "fr"));
  }, [tables]);

  if (status === "loading" || accessLoading) {
    return <div className="container mx-auto px-4 py-8"><p className="text-muted-foreground">Chargement...</p></div>;
  }
  if (!session) return null;
  if (!authorized) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-xl rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="mb-2 text-2xl font-bold">Accès refusé</h1>
          <p className="text-gray-600">Cette page est réservée aux administrateurs.</p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>Retour au tableau de bord</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-[#111827]">
      <div className="border-b border-[#e5e7eb] bg-white px-6 py-4">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1f2937] text-white">
              <Table2 size={18} />
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">Administration</h1>
              <p className="text-xs text-[#6b7280]">Export des tables</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSuperAdmin && (
              <Link href="/dashboard/admin/users" className="inline-flex items-center rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] hover:bg-[#f9fafb]">
                Gérer les admins
              </Link>
            )}
            <button
              onClick={fetchTables}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] hover:bg-[#f9fafb]"
              title="Rafraîchir"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Rafraîchir</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px]">
        <aside className="min-h-[calc(100vh-140px)] w-[300px] shrink-0 self-start border-r border-[#e5e7eb] bg-white">
          <div className="p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
                <SlidersHorizontal size={16} />
                <span>Filtres</span>
                {activeFiltersCount > 0 && (
                  <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2563eb] text-[10px] font-bold text-white">
                    {activeFiltersCount}
                  </span>
                )}
              </div>
              {activeFiltersCount > 0 && (
                <button onClick={() => setFilters(defaultFilters)} className="inline-flex items-center gap-1 text-xs text-[#2563eb] hover:underline">
                  <X size={12} /> Réinitialiser
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Recherche</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"><Search size={14} /></span>
                  <input type="text" value={filters.q} onChange={(e) => updateFilter("q", e.target.value)} placeholder="Titre, jeu, lieu..." className="w-full rounded-lg border border-[#d1d5db] bg-white py-2 pl-8 pr-3 text-sm placeholder:text-[#9ca3af] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#2563eb]" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Catégorie</label>
                <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]">
                  <option value="all">Toutes</option>
                  {gameCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Jeu</label>
                <input type="text" list="games-datalist" value={filters.game} onChange={(e) => updateFilter("game", e.target.value)} placeholder="Tous les jeux" className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#2563eb]" />
                <datalist id="games-datalist">{gameOptions.map((g) => <option key={g} value={g} />)}</datalist>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Statut</label>
                <select value={filters.status} onChange={(e) => updateFilter("status", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]">
                  <option value="all">Tous</option>
                  {Object.entries(tableStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Niveau</label>
                <select value={filters.level} onChange={(e) => updateFilter("level", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]">
                  <option value="all">Tous</option>
                  {tableLevels.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Lieu</label>
                <input type="text" value={filters.location} onChange={(e) => updateFilter("location", e.target.value)} placeholder="Ville, lieu..." className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#2563eb]" />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">En ligne</label>
                <select value={filters.isOnline} onChange={(e) => updateFilter("isOnline", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]">
                  <option value="all">Tous</option>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#374151]">Privée</label>
                <select value={filters.isPrivate} onChange={(e) => updateFilter("isPrivate", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]">
                  <option value="all">Toutes</option>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#374151]">Date du</label>
                  <input type="date" value={filters.dateFrom} onChange={(e) => updateFilter("dateFrom", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]" />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#374151]">Date au</label>
                  <input type="date" value={filters.dateTo} onChange={(e) => updateFilter("dateTo", e.target.value)} className="w-full rounded-lg border border-[#d1d5db] bg-white px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563eb]" />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-[#374151]">
                <input type="checkbox" checked={filters.includePast} onChange={(e) => updateFilter("includePast", e.target.checked)} className="rounded border-[#d1d5db] text-[#2563eb] focus:ring-[#2563eb]" />
                <span>Inclure les tables passées</span>
              </label>
            </div>
          </div>

          <div className="p-5 pt-0">
            <button
              onClick={handleExport}
              disabled={exporting || loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <Download size={16} />
              {exporting ? "Export en cours..." : "Exporter en Excel"}
            </button>
            <p className="mt-2 text-center text-[11px] text-[#9ca3af]">L&apos;export respecte les filtres actifs.</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-[#111827]">Tables</h2>
              <p className="mt-0.5 text-sm text-[#6b7280]">
                {loading ? "Chargement..." : `${tables.length} table${tables.length > 1 ? "s" : ""} trouvée${tables.length > 1 ? "s" : ""}`}
                {activeFiltersCount > 0 && !loading && (
                  <span className="text-[#2563eb]"> (filtre{activeFiltersCount > 1 ? "s" : ""} actif{activeFiltersCount > 1 ? "s" : ""})</span>
                )}
              </p>
            </div>
          </div>

          {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-[#e5e7eb] bg-[#f9fafb]">
                  <tr className="text-left text-[#6b7280]">
                    <th className="px-4 py-3 font-medium">Titre</th>
                    <th className="px-4 py-3 font-medium">Jeu</th>
                    <th className="px-4 py-3 font-medium">Catégorie</th>
                    <th className="px-4 py-3 font-medium">Statut</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Lieu</th>
                    <th className="px-4 py-3 font-medium">Places</th>
                    <th className="px-4 py-3 font-medium">Niveau</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f3f4f6]">
                  {loading ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-[#6b7280]">Chargement des tables...</td></tr>
                  ) : tables.length === 0 ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-[#6b7280]">Aucune table ne correspond aux filtres.</td></tr>
                  ) : (
                    tables.map((t) => (
                      <tr key={t._id} className="hover:bg-[#f9fafb]">
                        <td className="px-4 py-3">
                          <div className="max-w-[260px] truncate font-medium text-[#111827]" title={t.title}>{t.title}</div>
                          <div className="max-w-[260px] truncate text-[11px] text-[#9ca3af]">/{t.slug}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151]">{t.game}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151]">{t.category}</td>
                        <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151]">{formatDate(t.date)}</td>
                        <td className="px-4 py-3 text-[#374151]">
                          <div className="max-w-[180px] truncate" title={t.location}>{t.location}</div>
                          {t.isOnline && <span className="text-[10px] text-[#2563eb]">En ligne</span>}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151]">{t.playersCount} / {t.maxPlayers}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-[#374151]">{t.level}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#9ca3af]">Les e-mails et profils utilisateurs ne sont pas inclus.</p>
        </main>
      </div>
    </div>
  );
}

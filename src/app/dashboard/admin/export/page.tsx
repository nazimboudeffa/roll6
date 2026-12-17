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
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    open: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
    closed: "border-border bg-muted text-muted-foreground",
    draft: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  };
  const cls = styles[status] || "border-border bg-muted text-muted-foreground";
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

  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [tables, setTables] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const query = useMemo(() => buildQuery(filters), [filters]);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(`/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard/admin/export")}`);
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
    return <div className="page-shell"><p className="text-muted-foreground">Chargement...</p></div>;
  }
  if (!session) return null;
  if (!authorized) {
    return (
      <div className="page-shell">
        <div className="page-card w-full">
          <h1 className="mb-2 text-2xl font-bold">Accès refusé</h1>
          <p className="text-muted-foreground">Cette page est réservée aux administrateurs.</p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>Retour au tableau de bord</Button>
        </div>
      </div>
    );
  }

  return (
    <main className="page-shell space-y-8">
      <header className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
        <div className="page-header">
          <h1 className="page-title">Export des tables</h1>
          <p className="page-description">
            Filtrez les tables et exportez les résultats au format Excel.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
          <Button asChild variant="outline">
            <Link href="/dashboard/admin">Tableau de bord admin</Link>
          </Button>
          <Button variant="outline" onClick={fetchTables} disabled={loading}>
            <RefreshCw className={loading ? "animate-spin" : ""} />
            Rafraîchir
          </Button>
        </div>
      </header>

      <div className="flex flex-col items-start gap-6 md:flex-row">
        <aside className="page-card w-full shrink-0 md:w-[280px]">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <SlidersHorizontal size={16} />
                <span>Filtres</span>
                {activeFiltersCount > 0 && (
                  <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {activeFiltersCount}
                  </span>
                )}
              </h2>
              {activeFiltersCount > 0 && (
                <button type="button" onClick={() => setFilters(defaultFilters)} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline">
                  <X size={12} /> Réinitialiser
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="export-search" className="mb-1.5 block text-sm font-medium">Recherche</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"><Search size={14} /></span>
                  <Input id="export-search" type="text" value={filters.q} onChange={(e) => updateFilter("q", e.target.value)} placeholder="Titre, jeu, lieu..." className="bg-background pl-8" />
                </div>
              </div>

              <div>
                <label htmlFor="export-category" className="mb-1.5 block text-sm font-medium">Catégorie</label>
                <select id="export-category" value={filters.category} onChange={(e) => updateFilter("category", e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="all">Toutes</option>
                  {gameCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="export-game" className="mb-1.5 block text-sm font-medium">Jeu</label>
                <Input id="export-game" type="text" list="games-datalist" value={filters.game} onChange={(e) => updateFilter("game", e.target.value)} placeholder="Tous les jeux" className="bg-background" />
                <datalist id="games-datalist">{gameOptions.map((g) => <option key={g} value={g} />)}</datalist>
              </div>

              <div>
                <label htmlFor="export-status" className="mb-1.5 block text-sm font-medium">Statut</label>
                <select id="export-status" value={filters.status} onChange={(e) => updateFilter("status", e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="all">Tous</option>
                  {Object.entries(tableStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="export-level" className="mb-1.5 block text-sm font-medium">Niveau</label>
                <select id="export-level" value={filters.level} onChange={(e) => updateFilter("level", e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="all">Tous</option>
                  {tableLevels.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label htmlFor="export-location" className="mb-1.5 block text-sm font-medium">Lieu</label>
                <Input id="export-location" type="text" value={filters.location} onChange={(e) => updateFilter("location", e.target.value)} placeholder="Ville, lieu..." className="bg-background" />
              </div>

              <div>
                <label htmlFor="export-online" className="mb-1.5 block text-sm font-medium">En ligne</label>
                <select id="export-online" value={filters.isOnline} onChange={(e) => updateFilter("isOnline", e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="all">Tous</option>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </div>

              <div>
                <label htmlFor="export-private" className="mb-1.5 block text-sm font-medium">Privée</label>
                <select id="export-private" value={filters.isPrivate} onChange={(e) => updateFilter("isPrivate", e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="all">Toutes</option>
                  <option value="true">Oui</option>
                  <option value="false">Non</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-1">
                <div>
                  <label htmlFor="export-date-from" className="mb-1.5 block text-sm font-medium">Date du</label>
                  <Input id="export-date-from" type="date" value={filters.dateFrom} onChange={(e) => updateFilter("dateFrom", e.target.value)} className="bg-background" />
                </div>
                <div>
                  <label htmlFor="export-date-to" className="mb-1.5 block text-sm font-medium">Date au</label>
                  <Input id="export-date-to" type="date" value={filters.dateTo} onChange={(e) => updateFilter("dateTo", e.target.value)} className="bg-background" />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm">
                <input type="checkbox" checked={filters.includePast} onChange={(e) => updateFilter("includePast", e.target.checked)} className="rounded border-input accent-primary" />
                <span>Inclure les tables passées</span>
              </label>
            </div>
          </div>

          <div className="mt-5">
            <Button
              onClick={handleExport}
              disabled={exporting || loading}
              className="w-full"
            >
              <Download size={16} />
              {exporting ? "Export en cours..." : "Exporter en Excel"}
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">L&apos;export respecte les filtres actifs.</p>
          </div>
        </aside>

        <section aria-labelledby="export-tables-title" className="w-full min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="export-tables-title" className="text-2xl font-semibold">Tables</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {loading ? "Chargement..." : `${tables.length} table${tables.length > 1 ? "s" : ""} trouvée${tables.length > 1 ? "s" : ""}`}
                {activeFiltersCount > 0 && !loading && (
                  <span> (filtre{activeFiltersCount > 1 ? "s" : ""} actif{activeFiltersCount > 1 ? "s" : ""})</span>
                )}
              </p>
            </div>
          </div>

          {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">{error}</div>}

          <div className="overflow-hidden rounded-xl border bg-background">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr className="text-left text-muted-foreground">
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
                <tbody className="divide-y">
                  {loading ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">Chargement des tables...</td></tr>
                  ) : tables.length === 0 ? (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">Aucune table ne correspond aux filtres.</td></tr>
                  ) : (
                    tables.map((t) => (
                      <tr key={t._id} className="hover:bg-muted/50">
                        <td className="px-4 py-3">
                          <div className="max-w-[260px] truncate font-medium" title={t.title}>{t.title}</div>
                          <div className="max-w-[260px] truncate text-xs text-muted-foreground">/{t.slug}</div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{t.game}</td>
                        <td className="whitespace-nowrap px-4 py-3">{t.category}</td>
                        <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                        <td className="whitespace-nowrap px-4 py-3">{formatDate(t.date)}</td>
                        <td className="px-4 py-3">
                          <div className="max-w-[180px] truncate" title={t.location}>{t.location}</div>
                          {t.isOnline && <span className="text-xs text-muted-foreground">En ligne</span>}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">{t.playersCount} / {t.maxPlayers}</td>
                        <td className="whitespace-nowrap px-4 py-3">{t.level}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">Les e-mails et profils utilisateurs ne sont pas inclus.</p>
        </section>
      </div>
    </main>
  );
}

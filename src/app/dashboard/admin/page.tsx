"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type DashboardStats = {
  members: number;
  tables: number;
  openTables: number;
  upcomingTables: number;
  registrations: number;
};

export default function AdminPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) return;

    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/dashboard/stats", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(`Chargement des statistiques impossible (${response.status}).`);
        }

        const data = (await response.json()) as DashboardStats;
        if (!cancelled) setStats(data);
      } catch (error) {
        console.error("Erreur lors du chargement des statistiques :", error);
        if (!cancelled) {
          setStatsError("Les statistiques n’ont pas pu être chargées.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session]);

  return (
    <main className="m-auto my-10 max-w-6xl space-y-8 px-3">
      <header className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-3 text-center sm:text-left">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">Dashboard Admin</h1>
          <p className="text-muted-foreground">
            Vue d&apos;ensemble de la communauté Roll6.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
          <Button asChild variant="outline">
            <Link href="/dashboard/admin/export">Export des Tables</Link>
          </Button>
        </div>
      </header>

      <section aria-labelledby="site-stats-title" className="rounded-lg border bg-slate-50 p-6 shadow-md">
        <h2 id="site-stats-title" className="mb-4 text-2xl font-semibold">
          Statistiques du site
        </h2>
        {statsError ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {statsError}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {[
              { label: "Membres", value: stats?.members },
              { label: "Tables créées", value: stats?.tables },
              { label: "Tables ouvertes", value: stats?.openTables },
              { label: "Tables à venir", value: stats?.upcomingTables },
              { label: "Inscriptions", value: stats?.registrations },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border bg-white p-5 shadow-sm">
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-bold" aria-live="polite">
                  {value === undefined ? "…" : value.toLocaleString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Dices, Users } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatShortTableDate, truncateText } from "@/lib/helpers";

interface DashboardTable {
  _id: string;
  title: string;
  slug: string;
  game: string;
  category: string;
  date?: string;
  location: string;
  maxPlayers: number;
  playersCount: number;
  status: "open" | "closed" | "draft";
  isPrivate?: boolean;
}

export default function MyTables() {
  const [tables, setTables] = useState<DashboardTable[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard/tables", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Impossible de charger les tables");
        }

        setTables(data.tables ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTables();
  }, []);

  async function deleteTable(tableId: string) {
    if (!confirm("Voulez-vous vraiment supprimer cette table ?")) return;

    try {
      const response = await fetch("/api/dashboard/tables", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Suppression impossible");
      }

      setTables((current) =>
        current.filter((table) => table._id !== tableId),
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erreur inconnue");
    }
  }

  if (isLoading) {
    return <div className="p-4 text-center">Chargement de vos tables...</div>;
  }

  if (error) {
    return (
      <div className="p-4 text-center text-destructive">
        Erreur : {error}
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 text-center text-muted-foreground">
        <p>Vous n&apos;avez pas encore créé de table.</p>
        <Link href="/tables/new" className={buttonVariants({ variant: "default" })}>
          Proposer ma première table
        </Link>
      </div>
    );
  }

  const getStatusClasses = (table: DashboardTable) => {
    const isFull = table.playersCount >= table.maxPlayers;

    if (isFull) return "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300";
    if (table.status === "open") return "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300";
    if (table.status === "closed") return "bg-muted text-muted-foreground";
    return "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300";
  };

  return (
    <div className="p-4 md:p-6">
      <ul className="flex flex-col gap-4">
        {tables.map((table) => {
          const isFull = table.playersCount >= table.maxPlayers;
          const statusLabel = isFull
            ? "Complète"
            : table.status === "open"
              ? "Ouverte"
              : table.status === "closed"
                ? "Fermée"
                : "Brouillon";

          return (
            <li
              key={table._id}
              className="relative flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-lg"
            >
              <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(table)}`}
                >
                  {statusLabel}
                </span>
                {table.isPrivate && (
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    Privée
                  </span>
                )}
              </div>

              <div className="min-w-0 pr-24">
                <Link
                  href={`/dashboard/tables/${table.slug}`}
                  className="text-lg font-semibold text-foreground hover:underline"
                >
                  {truncateText(table.title, 60)}
                </Link>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Dices size={14} />
                    {table.game}
                  </span>
                  <span className="flex items-center gap-1">
                    <CalendarDays size={14} />
                    {formatShortTableDate(table.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} />
                    {table.playersCount}/{table.maxPlayers}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    (window.location.href = `/dashboard/tables/${table.slug}`)
                  }
                >
                  Voir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    (window.location.href = `/dashboard/tables/edit/${table.slug}`)
                  }
                >
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteTable(table._id)}
                >
                  Supprimer
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

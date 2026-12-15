"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Dices, MapPin } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatShortTableDate, truncateText } from "@/lib/helpers";

interface RegisteredTable {
  _id: string;
  title: string;
  slug: string;
  game: string;
  date?: string;
  location: string;
  isOnline: boolean;
}

export default function RegisteredTables() {
  const [tables, setTables] = useState<RegisteredTable[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await fetch("/api/dashboard/registered-tables");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Impossible de charger les inscriptions");
        }

        if (!Array.isArray(data.tables)) {
          throw new Error("Réponse invalide lors du chargement des inscriptions");
        }

        setTables(data.tables);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTables();
  }, []);

  if (isLoading) {
    return <div className="p-4 text-center">Chargement de vos inscriptions...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-500">Erreur : {error}</div>;
  }

  if (tables.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 text-center text-gray-500">
        <p>Vous n&apos;êtes inscrit à aucune table pour le moment.</p>
        <Link href="/tables" className={buttonVariants({ variant: "default" })}>
          Découvrir les tables
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <ul className="flex flex-col gap-4">
        {tables.map((table) => (
          <li
            key={table._id}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-lg"
          >
            <Link
              href={`/tables/${table.slug}`}
              className="text-lg font-semibold text-gray-800 hover:underline"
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
                <MapPin size={14} />
                {table.isOnline ? "En ligne" : table.location}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

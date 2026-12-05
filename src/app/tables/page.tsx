"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import TableFilterSidebar from "@/components/TableFilterSidebar";
import TableResults from "@/components/TableResults";
import { TableFilterValues } from "@/lib/validations";
import GameTable from "@/lib/types/table";

function getTitle({ game, category }: TableFilterValues) {
  if (game) return game;
  if (category) return category;
  return "Toutes les tables";
}

export default function Tables() {
  const searchParams = useSearchParams();
  const title = searchParams.get("title");
  const game = searchParams.get("game");
  const category = searchParams.get("category");
  const location = searchParams.get("location");
  const page = searchParams.get("page");

  const filterValues = useMemo(
    () => ({
      title: title ?? undefined,
      game: game ?? undefined,
      category: category ?? undefined,
      location: location ?? undefined,
    }),
    [title, game, category, location],
  );

  const [tables, setTables] = useState<GameTable[]>([]);
  const [totalTables, setTotalTables] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTables = async () => {
      setLoading(true);

      try {
        const response = await fetch("/api/tables", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...filterValues,
            page: page ? Number.parseInt(page) : 1,
            tablesPerPage: 8,
            status: "open",
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setTables(data.tables);
        setTotalTables(data.total);
      } catch (err) {
        console.error("Failed to fetch tables:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTables();
  }, [filterValues, page]);

  return (
    <main className="m-auto my-10 max-w-6xl space-y-8 px-3">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-3 text-center sm:text-left">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
            {getTitle(filterValues)}
          </h1>
          <p className="text-muted-foreground">
            Trouvez votre prochaine partie de jeu de rôle ou de société.
          </p>
        </div>
        <Link
          href="/tables/new"
          className={buttonVariants({ variant: "default" })}
        >
          Proposer une table
        </Link>
      </div>

      <section className="flex flex-col gap-6 md:flex-row">
        <TableFilterSidebar defaultValues={filterValues} />
        {loading ? (
          <p className="grow py-10 text-center text-muted-foreground">
            Chargement des tables...
          </p>
        ) : (
          <TableResults
            tables={tables}
            totalTables={totalTables}
            filterValues={filterValues}
            page={page ? Number.parseInt(page) : 1}
          />
        )}
      </section>
    </main>
  );
}

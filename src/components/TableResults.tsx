import { cn } from "@/lib/utils";
import { TableFilterValues } from "@/lib/validations";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import TableListItem from "./TableListItem";
import GameTable from "@/lib/types/table";

const tablesPerPage = 8;

interface TableResultsProps {
  tables: GameTable[];
  totalTables: number;
  filterValues: TableFilterValues;
  page: number;
}

export default function TableResults({
  tables,
  totalTables,
  filterValues,
  page = 1,
}: Readonly<TableResultsProps>) {
  return (
    <div className="grow space-y-4">
      {tables?.map((table) => (
        <Link
          key={table._id.toString()}
          href={`/tables/${table.slug}`}
          className="block"
        >
          <TableListItem table={table} />
        </Link>
      ))}
      {tables?.length === 0 && (
        <p className="m-auto py-10 text-center text-muted-foreground">
          Aucune table ne correspond à votre recherche. Essayez de modifier vos
          filtres.
        </p>
      )}
      {tables?.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(totalTables / tablesPerPage)}
          filterValues={filterValues}
        />
      )}
    </div>
  );
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  filterValues: TableFilterValues;
}

function Pagination({
  currentPage,
  totalPages,
  filterValues: { title, game, category, location },
}: Readonly<PaginationProps>) {
  function generatePageLink(page: number) {
    const searchParams = new URLSearchParams({
      ...(title && { title }),
      ...(game && { game }),
      ...(category && { category }),
      ...(location && { location }),
      page: page.toString(),
    });

    return `/tables?${searchParams.toString()}`;
  }

  return (
    <div className="flex items-center justify-between pt-2">
      <Link
        href={generatePageLink(currentPage - 1)}
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          currentPage <= 1 && "invisible",
        )}
      >
        <ArrowLeft size={16} />
        Précédent
      </Link>
      <span className="text-sm font-semibold">
        Page {currentPage} sur {totalPages}
      </span>
      <Link
        href={generatePageLink(currentPage + 1)}
        className={cn(
          "flex items-center gap-2 text-sm font-semibold",
          currentPage >= totalPages && "invisible",
        )}
      >
        Suivant
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}

import {
  Clock,
  Coins,
  CalendarDays,
  MapPin,
  Users,
  Dices,
} from "lucide-react";
import GameTable from "@/lib/types/table";
import {
  formatDuration,
  formatShortTableDate,
  relativeDate,
  truncateText,
} from "@/lib/helpers";

interface TableListItemProps {
  table: GameTable;
}

export default function TableListItem({ table }: Readonly<TableListItemProps>) {
  const playersCount = table.players?.length ?? 0;
  const isFull = playersCount >= table.maxPlayers;

  const statusLabel = isFull
    ? "Complète"
    : table.status === "open"
      ? "Ouverte"
      : table.status === "closed"
        ? "Fermée"
        : "Brouillon";

  const statusClasses = isFull
    ? "bg-amber-100 text-amber-700"
    : table.status === "open"
      ? "bg-green-100 text-green-700"
      : table.status === "closed"
        ? "bg-gray-100 text-gray-600"
        : "bg-yellow-100 text-yellow-700";

  return (
    <article
      id={table._id?.toString()}
      className="relative flex flex-col gap-4 rounded-xl border border-muted bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {String(table.category) === "JDR" ? "Jeu de rôle" : table.category}
            </span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
              {table.game}
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-semibold text-primary break-words">
            {truncateText(table.title, 60)}
          </h2>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusClasses}`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-primary" />
          <span>{formatShortTableDate(table.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-primary" />
          <span>{formatDuration(table.duration)}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={16} className="text-primary" />
          <span>
            {table.isOnline ? "En ligne" : table.location}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Users size={16} className="text-primary" />
          <span>
            {playersCount}/{table.maxPlayers} joueurs
          </span>
        </div>
        {(table.price ?? 0) > 0 && (
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-primary" />
            <span>{table.price} € / joueur</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Dices size={16} className="text-primary" />
          <span>{table.level}</span>
        </div>
      </div>

      <div className="flex justify-end">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={14} />
          Publiée {relativeDate(new Date(table.createdAt))}
        </span>
      </div>
    </article>
  );
}

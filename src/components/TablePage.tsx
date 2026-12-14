"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Markdown from "react-markdown";
import {
  CalendarCheck2,
  CalendarDays,
  Clock,
  Coins,
  Dices,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import GameTable from "@/lib/types/table";
import {
  formatDuration,
  formatMoney,
  formatTableDate,
} from "@/lib/helpers";
import { Button, buttonVariants } from "@/components/ui/button";
import { getAvatarSource } from "@/lib/avatars";

interface TablePageProps {
  readonly slug: string;
}

export default function TablePage({ slug }: TablePageProps) {
  const { data: session } = useSession();
  const [table, setTable] = useState<GameTable | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadTable = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/table", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Table introuvable");
      }

      setTable(data.table);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadTable();
  }, [loadTable]);

  async function handleAction(action: "join" | "leave") {
    setActionLoading(true);
    setActionError(null);

    try {
      const response = await fetch("/api/table/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, action }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Action impossible");
      }

      toast.success(
        action === "join"
          ? "Votre inscription est confirmée !"
          : "Vous êtes désinscrit de cette table.",
      );
      await loadTable();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Action impossible";
      setActionError(message);
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex w-full items-center justify-center gap-2 py-20 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Chargement de la table...
      </div>
    );
  }

  if (error || !table) {
    return (
      <div className="w-full py-20 text-center text-red-600">
        {error ?? "Table introuvable"}
      </div>
    );
  }

  const playersCount = table.players?.length ?? 0;
  const isFull = playersCount >= table.maxPlayers;
  const isHost = Boolean(
    session?.user?.id && String(table.userId) === String(session.user.id),
  );
  const currentUserId = session?.user?.id;
  const isRegistered = Boolean(
    currentUserId &&
      (table.players ?? []).some(
        (playerId) => String(playerId) === String(currentUserId),
      ),
  );
  const seatsLeft = Math.max(table.maxPlayers - playersCount, 0);

  const statusLabel = isFull
    ? "Complète"
    : table.status === "open"
      ? "Ouverte aux inscriptions"
      : table.status === "closed"
        ? "Inscriptions fermées"
        : "Brouillon";

  return (
    <section className="w-full grow space-y-8">
      <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {String(table.category) === "JDR" ? "Jeu de rôle" : table.category}
              </span>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {table.game}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isFull
                    ? "bg-amber-100 text-amber-700"
                    : table.status === "open"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                }`}
              >
                {statusLabel}
              </span>
              {table.isPrivate && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  Table privée
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{table.title}</h1>
            <p className="text-muted-foreground">
              Proposée par{" "}
              {table.host?.username ? (
                <Link
                  href={`/u/${table.host.username}`}
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  @{table.host.username}
                </Link>
              ) : (
                <span className="font-medium">
                  {table.host?.name ?? "un meneur de jeu"}
                </span>
              )}
            </p>
          </div>

          {isHost && (
            <Link
              href={`/dashboard/tables/edit/${table.slug}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Modifier
            </Link>
          )}
        </div>

        <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarDays size={18} className="text-primary" />
            <span>{formatTableDate(table.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            <span>{formatDuration(table.duration)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin size={18} className="text-primary" />
            <span>{table.isOnline ? "Partie en ligne" : table.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Dices size={18} className="text-primary" />
            <span>{table.level}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users size={18} className="text-primary" />
            <span>
              {playersCount}/{table.maxPlayers} joueurs inscrits
              {!isFull && ` · ${seatsLeft} place${seatsLeft > 1 ? "s" : ""} restante${seatsLeft > 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Coins size={18} className="text-primary" />
            <span>
              {table.price > 0 ? `${formatMoney(table.price)} / joueur` : "Gratuit"}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-6">
          {!session ? (
            <Link
              href={`/auth/sign-in?callbackUrl=${encodeURIComponent(
                `/tables/${table.slug}`,
              )}`}
              className={buttonVariants({ variant: "default" })}
            >
              Se connecter pour s&apos;inscrire
            </Link>
          ) : isHost ? (
            <span className="rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
              Vous êtes le meneur de jeu de cette table.
            </span>
          ) : isRegistered ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-green-50 px-3 py-2 text-sm font-medium text-green-700">
                Vous êtes inscrit à cette table.
              </span>
              <Button
                variant="outline"
                disabled={actionLoading}
                onClick={() => handleAction("leave")}
              >
                {actionLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Se désinscrire
              </Button>
            </div>
          ) : table.status !== "open" ? (
            <span className="rounded-md bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600">
              Les inscriptions sont fermées.
            </span>
          ) : isFull ? (
            <span className="rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700">
              Cette table est complète.
            </span>
          ) : (
            <Button
              disabled={actionLoading}
              onClick={() => handleAction("join")}
            >
              {actionLoading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              S&apos;inscrire
            </Button>
          )}

          {table.contactUrl && (
            <a
              href={table.contactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Contacter le MJ
            </a>
          )}

          {table.pollUrl && (
            <a
              href={table.pollUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline" })}
            >
              <CalendarCheck2 className="mr-2 h-4 w-4" />
              Répondre au sondage
            </a>
          )}
        </div>

        {actionError && (
          <p className="mt-3 text-sm text-red-600">{actionError}</p>
        )}
        {table.isPrivate && (
          <p className="mt-4 text-sm text-muted-foreground">
            Cette table est privée : elle n&apos;apparaît pas dans la liste
            publique, mais reste accessible via son lien.
          </p>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <h2 className="mb-4 text-xl font-semibold">À propos de la table</h2>
          <div className="prose max-w-none text-slate-700">
            <Markdown>{table.description}</Markdown>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <UserRound size={18} />
            Joueurs inscrits
          </h2>

          {playersCount === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucun joueur inscrit pour le moment. Soyez le premier !
            </p>
          ) : (
            <ul className="space-y-3">
              {(table.playerProfiles ?? []).map((player) => {
                const content = (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getAvatarSource(player.image ?? null)}
                      alt=""
                      className="h-9 w-9 rounded-full border object-cover"
                    />
                    <div className="min-w-0">
                      <span className="block truncate text-sm font-medium group-hover:underline">
                        {player.name ?? player.username ?? "Joueur"}
                      </span>
                      {player.username && (
                        <span className="block truncate text-xs text-muted-foreground">
                          @{player.username}
                        </span>
                      )}
                    </div>
                  </>
                );

                return (
                  <li key={player.userId}>
                    {player.username ? (
                      <Link
                        href={`/u/${player.username}`}
                        className="group flex items-center gap-3 rounded-md -mx-2 px-2 py-1 hover:bg-muted/50"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-2 py-1">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-5 border-t pt-4 text-sm text-muted-foreground">
            {seatsLeft > 0
              ? `${seatsLeft} place${seatsLeft > 1 ? "s" : ""} encore disponible${seatsLeft > 1 ? "s" : ""}.`
              : "Toutes les places sont prises."}
          </div>
        </aside>
      </div>
    </section>
  );
}

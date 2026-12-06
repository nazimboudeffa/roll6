"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Profile from "@/lib/types/profile";
import { truncateText } from "@/lib/helpers";
import { getAvatarSource } from "@/lib/avatars";

export default function ProfilesListPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch("/api/profiles", { method: "GET" })
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de charger les profils");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.profiles)) {
          setProfiles(data.profiles);
        } else if (data.profile) {
          setProfiles([data.profile]);
        } else {
          setProfiles([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-4 text-center">Chargement des profils...</div>;
  if (error) return <div className="p-4 text-center text-red-600">{error}</div>;

  return (
    <main className="mx-auto my-10 max-w-5xl px-4">
      <div className="mb-8 space-y-3 text-center">
        <h1 className="text-3xl font-bold">La communauté</h1>
        <p className="text-muted-foreground">
          Découvrez les joueurs et les meneurs de jeu inscrits sur Roll6.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {profiles.length === 0 && (
          <div className="col-span-full text-center text-muted-foreground">
            Aucun profil trouvé.
          </div>
        )}
        {profiles.map((profile) => (
          <Link
            key={profile._id ?? profile.username}
            href={`/u/${profile.username}`}
          >
            <div className="h-full rounded-2xl border p-8 text-center shadow-lg transition-shadow hover:shadow-xl">
              <Image
                src={getAvatarSource(profile?.image ?? null)}
                alt={`${profile?.name}'s avatar`}
                width={100}
                height={100}
                className="mx-auto mb-4 h-24 w-24 rounded-full object-cover"
              />
              <h1 className="text-xl font-semibold text-slate-800">
                {truncateText(profile?.name, 20)}
              </h1>
              <h2 className="mb-4 font-semibold text-slate-500">
                {profile?.experience ?? "Débutant"}
              </h2>
              <div className="flex flex-col gap-1">
                {profile?.favoriteGames && profile.favoriteGames.length > 0 && (
                  <>
                    {profile.favoriteGames.map((game: string) => (
                      <span
                        key={game}
                        className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground transition hover:bg-muted/80"
                      >
                        {game}
                      </span>
                    ))}
                  </>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

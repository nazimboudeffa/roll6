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

  if (loading) return <div className="page-shell max-w-5xl text-center text-muted-foreground">Chargement des profils...</div>;
  if (error) return <div className="page-shell max-w-5xl text-center text-destructive">{error}</div>;

  return (
    <main className="page-shell max-w-5xl">
      <div className="page-header mb-8 text-center">
        <h1 className="page-title">La communauté</h1>
        <p className="page-description">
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
            <div className="page-card h-full text-center transition-shadow hover:shadow-md">
              <Image
                src={getAvatarSource(profile?.image ?? null)}
                alt={`${profile?.name}'s avatar`}
                width={100}
                height={100}
                className="mx-auto mb-4 h-24 w-24 rounded-full object-cover"
              />
              <h2 className="text-xl font-semibold text-slate-900">
                {truncateText(profile?.name, 20)}
              </h2>
              <p className="mb-4 font-semibold text-muted-foreground">
                {profile?.experience ?? "Débutant"}
              </p>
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

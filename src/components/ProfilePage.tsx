"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Markdown from "react-markdown";
import Profile from "@/lib/types/profile";
import { getAvatarSource } from "@/lib/avatars";
import { Dices, Globe, Star } from "lucide-react";

interface ProfilePageProps {
  readonly username: string;
}

export default function ProfilePage({ username }: ProfilePageProps) {
  const [profile, setProfile] = useState<Profile | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/profile?username=${encodeURIComponent(username)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Profil introuvable");
        return res.json();
      })
      .then((data) => {
        setProfile(data.profile);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [username]);

  if (loading) return <div className="p-4 text-center">Chargement du profil...</div>;
  if (error) return <div className="p-4 text-center text-destructive">{error}</div>;

  return (
    <section className="w-full">
      <div className="page-card sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:gap-8">
          <Image
            src={getAvatarSource(profile?.image ?? null)}
            alt={`${profile?.name}'s avatar`}
            width={120}
            height={120}
            className="mx-auto mb-6 h-28 w-28 rounded-full border-2 border-border object-cover shadow-sm md:mx-0 md:mb-0"
          />
          <div className="flex-1 text-center md:text-left">
            <h1 className="mb-1 text-2xl font-bold text-foreground md:text-3xl">
              {profile?.name}
            </h1>
            <div className="mb-2 font-medium text-muted-foreground">
              @{profile?.username}
            </div>
            <div className="mb-2 flex flex-wrap justify-center gap-2 md:justify-start">
              {profile?.favoriteGames?.map((game: string) => (
                <span
                  key={game}
                  className="rounded-full border border-sky-200 bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300"
                >
                  {game}
                </span>
              ))}
            </div>
            <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-center">
              <span className="inline-flex items-center gap-2 rounded-md bg-green-50 px-3 py-1 text-lg font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                <Star size={16} />
                {profile?.experience ?? "Débutant"}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-foreground">
            <Globe size={18} />
            Site web
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            {profile?.website ? (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-mono text-sm text-blue-600 hover:underline dark:text-blue-400"
              >
                {profile.website}
              </a>
            ) : (
              <span className="inline-block text-sm italic text-muted-foreground">
                Aucun site renseigné.
              </span>
            )}
          </div>
        </div>

        <div className="mt-8">
          <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-foreground">
            <Dices size={18} />
            À propos
          </h2>
          <div className="whitespace-pre-line text-base leading-relaxed text-foreground">
            <Markdown>
              {profile?.bio ??
                "Ce joueur n'a pas encore renseigné de présentation."}
            </Markdown>
          </div>
        </div>
      </div>
    </section>
  );
}

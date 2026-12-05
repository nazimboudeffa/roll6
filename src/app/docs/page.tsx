"use client";
import Link from "next/link";

export default function Docs() {
  return (
    <main className="m-auto my-10 max-w-5xl space-y-5 px-3 text-center">
      <h1 className="font-bold">Documentation</h1>
      <p>
        Table & Dés est une plateforme de mise en relation entre meneurs de jeu
        et joueurs.
      </p>
      <p>
        Vous pouvez proposer une table, réserver votre place ou consulter les
        profils des joueurs.
      </p>
      <p>
        <Link href="/tables" className="text-blue-500 hover:underline">
          Parcourir les tables
        </Link>
      </p>
      <p>
        <Link href="/tables/new" className="text-blue-500 hover:underline">
          Proposer une table
        </Link>
      </p>
      <p>
        <Link href="/u" className="text-blue-500 hover:underline">
          Parcourir les profils
        </Link>
      </p>
      <p>
        Table & Dés est un projet libre et open-source. Il n&apos;est affilié à
        aucune entreprise ni organisation.
      </p>
      <p>
        Si vous trouvez un bug, ouvrez une issue sur{" "}
        <Link
          href="https://github.com/rapidosaas"
          className="text-blue-500 hover:underline"
        >
          GitHub
        </Link>
        .
      </p>
      <p>
        Pour toute question ou suggestion, contactez-nous sur{" "}
        <Link
          href="https://www.facebook.com/CodeurGrosArgent"
          className="text-blue-500 hover:underline"
        >
          Facebook
        </Link>
        .
      </p>
    </main>
  );
}

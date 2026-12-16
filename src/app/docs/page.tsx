"use client";
import Link from "next/link";

export default function Docs() {
  return (
    <main className="page-shell max-w-3xl">
      <section className="page-card space-y-4">
        <h1 className="page-title">Documentation</h1>
        <p className="leading-7 text-muted-foreground">
          Roll6 est une plateforme de mise en relation entre meneurs de jeu et
          joueurs.
        </p>
        <p className="leading-7 text-muted-foreground">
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
        <p className="leading-7 text-muted-foreground">
          Roll6 est un projet libre et open-source. Il n&apos;est affilié à
          aucune entreprise ni organisation.
        </p>
        <p className="leading-7 text-muted-foreground">
          Si vous trouvez un bug, ouvrez une issue sur{" "}
          <Link
            href="https://github.com/nazimboudeffa/roll6"
            className="text-blue-500 hover:underline"
          >
            GitHub
          </Link>
          .
        </p>
        <p className="leading-7 text-muted-foreground">
          Pour toute question ou suggestion, contactez-nous sur{" "}
          <Link
            href="https://www.facebook.com/CodeurGrosArgent"
            className="text-blue-500 hover:underline"
          >
            Facebook
          </Link>
          .
        </p>
      </section>
    </main>
  );
}

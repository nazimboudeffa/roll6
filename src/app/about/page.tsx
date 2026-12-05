"use client";
import Link from "next/link";
import { Dices, Globe, Heart, Users, MessagesSquare } from "lucide-react";

export default function About() {
  return (
    <main className="m-auto my-10 max-w-5xl space-y-8 px-3 text-center">
      <h1 className="text-4xl font-bold flex items-center justify-center">
        <Users className="w-10 h-10 mr-3 text-blue-500" /> À propos de Table & Dés
      </h1>

      <section>
        <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center">
          <Dices className="w-6 h-6 mr-2 text-gray-700" /> Qu&apos;est-ce que
          Table & Dés ?
        </h2>
        <p className="mb-2">
          Table & Dés est une plateforme de mise en relation entre meneurs de
          jeu et joueurs. Vous pouvez{" "}
          <Link href="/tables" className="text-blue-500 hover:underline">
            trouver une table
          </Link>{" "}
          ou{" "}
          <Link href="/u" className="text-blue-500 hover:underline">
            parcourir les profils
          </Link>
          .
        </p>
        <p>
          Que vous soyez amateur de jeu de rôle ou de jeu de société, tout le
          monde peut proposer une table. Table & Dés est un projet libre et
          open-source, sans affiliation avec un éditeur ou une organisation.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center">
          <Heart className="w-6 h-6 mr-2 text-gray-700" /> Comment ça marche ?
        </h2>
        <p className="mb-2">
          Un meneur de jeu choisit un jeu dans le catalogue, indique une date,
          un lieu, une durée et un nombre de places, puis publie sa table.
        </p>
        <p className="mb-2">
          Les joueurs intéressés consultent la fiche de la table et réservent
          leur place. Le nombre de places restantes est mis à jour
          automatiquement.
        </p>
        <p>
          Chaque table peut proposer un lien de contact externe (Discord, groupe
          privé, formulaire) pour poursuivre les échanges.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center">
          <Globe className="w-6 h-6 mr-2 text-gray-700" /> Les fonctionnalités
        </h2>
        <p>
          Un catalogue mixte de jeux de rôle et de jeux de société, des filtres
          par jeu, catégorie et lieu, une gestion des inscriptions et des profils
          de joueurs.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4 flex items-center justify-center">
          <MessagesSquare className="w-6 h-6 mr-2 text-gray-700" /> Nous contacter
        </h2>
        <p>
          Si vous trouvez un bug, ouvrez une issue sur{" "}
          <Link
            href="https://github.com/rapidosaas"
            className="text-blue-500 hover:underline ml-1"
          >
            GitHub
          </Link>
          .
        </p>
        <p>
          Pour toute question ou suggestion, contactez-nous sur{" "}
          <Link
            href="https://www.facebook.com/CodeurGrosArgent"
            className="text-blue-500 hover:underline ml-1"
          >
            Facebook
          </Link>
          .
        </p>
      </section>

      <p className="mt-6">Merci d&apos;utiliser Table & Dés !</p>
    </main>
  );
}

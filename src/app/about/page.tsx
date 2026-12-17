"use client";
import Link from "next/link";
import { Dices, Globe, Heart, Users, MessagesSquare } from "lucide-react";

export default function About() {
  return (
    <main className="page-shell space-y-6">
      <h1 className="page-title flex items-center gap-3">
        <Users className="mr-3 h-10 w-10 shrink-0 text-blue-500 dark:text-blue-400" /> À propos de Roll6
      </h1>

      <section className="page-card space-y-4 text-center">
        <h2 className="flex items-center justify-center text-xl font-semibold">
          <Dices className="w-6 h-6 mr-2 text-muted-foreground" /> Qu&apos;est-ce que
          Roll6 ?
        </h2>
        <p className="leading-7 text-muted-foreground">
          Roll6 est une plateforme de mise en relation entre meneurs de
          jeu et joueurs. Vous pouvez{" "}
          <Link href="/tables" className="text-blue-500 hover:underline dark:text-blue-400">
            trouver une table
          </Link>{" "}
          ou{" "}
          <Link href="/u" className="text-blue-500 hover:underline dark:text-blue-400">
            parcourir les profils
          </Link>
          .
        </p>
        <p className="leading-7 text-muted-foreground">
          Que vous soyez amateur de jeu de rôle ou de jeu de société, tout le
          monde peut proposer une table. Roll6 est un projet libre et
          open-source, sans affiliation avec un éditeur ou une organisation.
        </p>
      </section>

      <section className="page-card space-y-4 text-center">
        <h2 className="flex items-center justify-center text-xl font-semibold">
          <Heart className="w-6 h-6 mr-2 text-muted-foreground" /> Comment ça marche ?
        </h2>
        <p className="leading-7 text-muted-foreground">
          Un meneur de jeu choisit un jeu dans le catalogue, indique une date,
          un lieu, une durée et un nombre de places, puis publie sa table.
        </p>
        <p className="leading-7 text-muted-foreground">
          Les joueurs intéressés consultent la fiche de la table et réservent
          leur place. Le nombre de places restantes est mis à jour
          automatiquement.
        </p>
        <p className="leading-7 text-muted-foreground">
          Chaque table peut proposer un lien de contact externe (Discord, groupe
          privé, formulaire) pour poursuivre les échanges.
        </p>
      </section>

      <section className="page-card space-y-4 text-center">
        <h2 className="flex items-center justify-center text-xl font-semibold">
          <Globe className="w-6 h-6 mr-2 text-muted-foreground" /> Les fonctionnalités
        </h2>
        <p className="leading-7 text-muted-foreground">
          Un catalogue mixte de jeux de rôle et de jeux de société, des filtres
          par jeu, catégorie et lieu, une gestion des inscriptions et des profils
          de joueurs.
        </p>
      </section>

      <section className="page-card space-y-4 text-center">
        <h2 className="flex items-center justify-center text-xl font-semibold">
          <MessagesSquare className="w-6 h-6 mr-2 text-muted-foreground" /> Nous contacter
        </h2>
        <p className="leading-7 text-muted-foreground">
          Un problème technique ? Contactez-nous sur{" "}
          <Link
            href="https://codewithadu.de/"
            className="ml-1 text-blue-500 hover:underline dark:text-blue-400"
          >
            codewithadu.de
          </Link>
        </p>
      </section>

      <p className="text-center font-medium text-muted-foreground">Merci d&apos;utiliser Roll6 !</p>
    </main>
  );
}

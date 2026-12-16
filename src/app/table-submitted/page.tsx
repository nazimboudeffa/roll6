import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="page-shell max-w-2xl">
      <section className="page-card space-y-5 text-center">
        <h1 className="page-title">Table créée !</h1>
        <p className="page-description">
          Votre table a bien été enregistrée. Les joueurs peuvent maintenant la
          découvrir et réserver leur place.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/tables" className={buttonVariants({ variant: "default" })}>
            Voir les tables
          </Link>
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "outline" })}
          >
            Aller au tableau de bord
          </Link>
        </div>
      </section>
    </main>
  );
}

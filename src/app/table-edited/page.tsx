import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="page-shell max-w-2xl">
      <section className="page-card space-y-5 text-center">
        <h1 className="page-title">Table mise à jour</h1>
        <p className="page-description">
          Les modifications de votre table ont bien été enregistrées.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard" className={buttonVariants({ variant: "default" })}>
            Retour au tableau de bord
          </Link>
          <Link href="/tables" className={buttonVariants({ variant: "outline" })}>
            Voir les tables
          </Link>
        </div>
      </section>
    </main>
  );
}

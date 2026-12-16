import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="page-shell max-w-2xl">
      <section className="page-card space-y-5 text-center">
        <h1 className="page-title">Table supprimée</h1>
        <p className="page-description">Votre table a bien été supprimée.</p>
        <Link href="/dashboard" className={buttonVariants({ variant: "default" })}>
          Retour au tableau de bord
        </Link>
      </section>
    </main>
  );
}

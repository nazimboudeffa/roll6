import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="m-auto my-10 max-w-2xl space-y-5 px-3 text-center">
      <h1 className="text-3xl font-bold">Table mise à jour</h1>
      <p className="text-muted-foreground">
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
    </main>
  );
}

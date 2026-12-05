import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="m-auto my-10 max-w-2xl space-y-5 px-3 text-center">
      <h1 className="text-3xl font-bold">Table créée !</h1>
      <p className="text-muted-foreground">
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
    </main>
  );
}

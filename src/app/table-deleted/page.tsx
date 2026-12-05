import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="m-auto my-10 max-w-2xl space-y-5 px-3 text-center">
      <h1 className="text-3xl font-bold">Table supprimée</h1>
      <p className="text-muted-foreground">Votre table a bien été supprimée.</p>
      <Link href="/dashboard" className={buttonVariants({ variant: "default" })}>
        Retour au tableau de bord
      </Link>
    </main>
  );
}

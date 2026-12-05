import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-5xl space-y-5 px-3 py-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            Réservez votre place autour de la table.
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <Link href="/tables" className="hover:underline">
              Tables
            </Link>
            <Link href="/about" className="hover:underline">
              À propos
            </Link>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-muted-foreground">
            <Link href="/tos" className="hover:underline">
              Conditions d&apos;utilisation
            </Link>
            <Link href="/privacy-policy" className="hover:underline">
              Confidentialité
            </Link>
          </div>
        </div>
        <div className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Table & Dés. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}

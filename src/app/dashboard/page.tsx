"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import MyTables from "@/components/MyTables";
import RegisteredTables from "@/components/RegisteredTables";

function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (!session)
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard")}`,
      );
  }, [session, status, router]);

  useEffect(() => {
    if (!session) return;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authorized) setIsAdmin(true);
        if (data?.isSuperAdmin) setIsSuperAdmin(true);
      })
      .catch((error: unknown) => {
        console.error("Erreur lors de la vérification des droits admin :", error);
      });
  }, [session]);

  if (status === "loading") return null;
  if (!session) return null;

  return (
    <main className="page-shell">
      <header className="mb-8">
        <h1 className="page-title">Tableau de bord</h1>
      </header>

      {isSuperAdmin && (
        <section className="page-card mb-8">
          <h2 className="mb-3 text-2xl font-semibold">Super Administration</h2>
          <p className="mb-5 text-muted-foreground">
            Gérez les aspects super secrets de la plateforme.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => router.push("/dashboard/super-admin")}
              className="px-6 py-3 text-base"
              variant="outline"
            >
              Dashboard super admin
            </Button>
          </div>
        </section>
      )}

      {isAdmin && (
        <section className="page-card mb-8">
          <h2 className="mb-3 text-2xl font-semibold">Administration</h2>
          <p className="mb-5 text-muted-foreground">
            Gérez les aspects administratifs de la plateforme.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => router.push("/dashboard/admin")}
              className="px-6 py-3 text-base"
              variant="outline"
            >
              Dashboard admin
            </Button>
          </div>
        </section>
      )}

      <section className="page-card mb-8">
        <h2 className="mb-3 text-2xl font-semibold">Proposer une table</h2>
        <p className="mb-5 text-muted-foreground">
          Créez une nouvelle table, choisissez votre jeu et ouvrez les
          inscriptions aux joueurs.
        </p>
        <Button
          onClick={() => router.push("/tables/new")}
          className="px-6 py-3 text-base"
        >
          Proposer une table
        </Button>
      </section>

      <section className="page-card mb-8">
        <h2 className="mb-4 text-2xl font-semibold">Mes tables</h2>
        <MyTables />
      </section>

      <section className="page-card mb-8">
        <h2 className="mb-4 text-2xl font-semibold">
          Mes inscriptions
        </h2>
        <RegisteredTables />
      </section>
    </main>
  );
}

export default Dashboard;

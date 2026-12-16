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
      .catch(() => {});
  }, [session]);

  if (status === "loading") return null;
  if (!session) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Tableau de bord</h1>

      <div className="mb-8 rounded-lg border bg-slate-50 p-6 shadow-md">
        <h2 className="mb-3 text-2xl font-semibold">Proposer une table</h2>
        <p className="mb-5 text-gray-600">
          Créez une nouvelle table, choisissez votre jeu et ouvrez les
          inscriptions aux joueurs.
        </p>
        <Button
          onClick={() => router.push("/tables/new")}
          className="px-6 py-3 text-base"
        >
          Proposer une table
        </Button>
      </div>

      {isAdmin && (
        <div className="mb-8 rounded-lg border border-blue-200 bg-blue-50 p-6 shadow-md">
          <h2 className="mb-3 text-2xl font-semibold">Administration</h2>
          <p className="mb-5 text-gray-700">
            Exportez les tables en Excel (filtres + tableau), comme sur l&apos;espace admin.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => router.push("/dashboard/admin")}
              className="px-6 py-3 text-base"
              variant="outline"
            >
              Ouvrir l&apos;export des tables
            </Button>
            {isSuperAdmin && (
              <Button
                onClick={() => router.push("/dashboard/admin/users")}
                className="px-6 py-3 text-base"
                variant="outline"
              >
                Gérer les rôles admin
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="mb-8 rounded-lg border bg-slate-50 shadow-md">
        <h2 className="mb-3 p-6 pb-0 text-2xl font-semibold">Mes tables</h2>
        <MyTables />
      </div>

      <div className="mb-8 rounded-lg border bg-slate-50 shadow-md">
        <h2 className="mb-3 p-6 pb-0 text-2xl font-semibold">
          Mes inscriptions
        </h2>
        <RegisteredTables />
      </div>
    </div>
  );
}

export default Dashboard;

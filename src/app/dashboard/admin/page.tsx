"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw, Shield, Users } from "lucide-react";

type Filters = {
  q: string;
  status: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  includePast: boolean;
};

const defaultFilters: Filters = {
  q: "",
  status: "all",
  category: "all",
  dateFrom: "",
  dateTo: "",
  includePast: false,
};

type AdminUser = {
  userId: string;
  email: string;
  username?: string;
  name?: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
};

function buildQuery(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.category !== "all") params.set("category", filters.category);
  if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters.dateTo) params.set("dateTo", filters.dateTo);
  if (filters.includePast) params.set("includePast", "true");
  return params.toString();
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [accessLoading, setAccessLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [exporting, setExporting] = useState(false);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [savingEmail, setSavingEmail] = useState<string | null>(null);

  const query = useMemo(() => buildQuery(filters), [filters]);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard/admin")}`,
      );
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) {
            setAuthorized(false);
            setAccessLoading(false);
          }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setAuthorized(Boolean(data.authorized));
          setIsSuperAdmin(Boolean(data.isSuperAdmin));
          setAdminEmail(data.email ?? null);
          setAccessLoading(false);
        }
      } catch {
        if (!cancelled) {
          setAuthorized(false);
          setAccessLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session, status, router]);

  const fetchUsers = useCallback(async () => {
    if (!isSuperAdmin) return;
    setUsersLoading(true);
    setUsersError(null);
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Erreur de chargement.");
      setUsers(data.users || []);
    } catch (e) {
      setUsersError(e instanceof Error ? e.message : "Erreur de chargement.");
    } finally {
      setUsersLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (authorized && isSuperAdmin) {
      fetchUsers();
    }
  }, [authorized, isSuperAdmin, fetchUsers]);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch(`/api/admin/export?${query}`);
      if (res.status === 401 || res.status === 403) {
        alert("Accès non autorisé.");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || "Export impossible.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const disposition = res.headers.get("Content-Disposition") || "";
      const match = disposition.match(/filename="([^"]+)"/);
      a.href = url;
      a.download = match?.[1] || "roll6-tables.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Export impossible.");
    } finally {
      setExporting(false);
    }
  }

  async function toggleAdmin(user: AdminUser, nextValue: boolean) {
    setSavingEmail(user.email);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email, isAdmin: nextValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Mise à jour impossible.");
      await fetchUsers();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Mise à jour impossible.");
    } finally {
      setSavingEmail(null);
    }
  }

  async function addAdminByEmail() {
    const email = newAdminEmail.trim().toLowerCase();
    if (!email) return;
    setSavingEmail(email);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, isAdmin: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Ajout impossible.");
      setNewAdminEmail("");
      await fetchUsers();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Ajout impossible.");
    } finally {
      setSavingEmail(null);
    }
  }

  if (status === "loading" || accessLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  if (!session) return null;

  if (!authorized) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-xl rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="mb-2 text-2xl font-bold">Accès refusé</h1>
          <p className="text-gray-600">
            Cette page est réservée aux administrateurs. Si vous pensez que
            c&apos;est une erreur, contactez le propriétaire du site.
          </p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>
            Retour au tableau de bord
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Shield className="h-7 w-7 text-blue-600" />
            Administration
          </h1>
          <p className="mt-1 text-muted-foreground">
            Connecté en tant que {adminEmail}
            {isSuperAdmin ? " (super-admin)" : " (admin)"}
          </p>
        </div>
      </div>

      <div className="mb-8 rounded-lg border bg-slate-50 p-6 shadow-md">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold">
          <Download className="h-5 w-5" />
          Export des tables (Excel)
        </h2>
        <p className="mb-5 text-sm text-gray-600">
          Exporte les tables au format .xlsx. Les filtres sont optionnels.
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700">Recherche</span>
            <input
              value={filters.q}
              onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
              placeholder="Titre, jeu, lieu..."
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700">Statut</span>
            <select
              value={filters.status}
              onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="all">Tous</option>
              <option value="open">Ouverte</option>
              <option value="closed">Fermée</option>
              <option value="draft">Brouillon</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700">Catégorie</span>
            <select
              value={filters.category}
              onChange={(e) => setFilters((p) => ({ ...p, category: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="all">Toutes</option>
              <option value="Jeu de rôle">Jeu de rôle</option>
              <option value="Jeu de société">Jeu de société</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700">Date du</span>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters((p) => ({ ...p, dateFrom: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-gray-700">Date au</span>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters((p) => ({ ...p, dateTo: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={filters.includePast}
              onChange={(e) =>
                setFilters((p) => ({ ...p, includePast: e.target.checked }))
              }
              className="rounded border-gray-300"
            />
            Inclure les tables passées
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={handleExport} disabled={exporting}>
            <Download className="mr-2 h-4 w-4" />
            {exporting ? "Export en cours..." : "Exporter en Excel"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setFilters(defaultFilters)}
            disabled={exporting}
          >
            Réinitialiser les filtres
          </Button>
        </div>
      </div>

      {isSuperAdmin && (
        <div className="rounded-lg border bg-slate-50 p-6 shadow-md">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Users className="h-5 w-5" />
                Gestion des administrateurs
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Donnez ou retirez l&apos;accès admin à un utilisateur. Le
                super-admin est défini par la variable d&apos;environnement{" "}
                <code className="rounded bg-gray-200 px-1">SUPER_ADMIN_EMAIL</code>.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={fetchUsers}
              disabled={usersLoading}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${usersLoading ? "animate-spin" : ""}`}
              />
              Actualiser
            </Button>
          </div>

          <div className="mb-5 flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="email@exemple.com"
              className="max-w-sm flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button
              onClick={addAdminByEmail}
              disabled={!newAdminEmail.trim() || savingEmail !== null}
            >
              Ajouter un admin
            </Button>
          </div>

          {usersError && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {usersError}
            </div>
          )}

          <div className="overflow-x-auto rounded-md border bg-white">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Pseudo / Nom</th>
                  <th className="px-4 py-3 font-medium">Rôle</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {usersLoading ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      Chargement...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.userId} className="hover:bg-gray-50">
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {u.username ? `@${u.username}` : u.name || "—"}
                      </td>
                      <td className="px-4 py-3">
                        {u.isSuperAdmin ? (
                          <span className="inline-flex rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                            Super-admin
                          </span>
                        ) : u.isAdmin ? (
                          <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                            Admin
                          </span>
                        ) : (
                          <span className="text-gray-400">Utilisateur</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {u.isSuperAdmin ? (
                          <span className="text-xs text-gray-400">—</span>
                        ) : (
                          <label className="inline-flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={u.isAdmin}
                              disabled={savingEmail === u.email}
                              onChange={(e) => toggleAdmin(u, e.target.checked)}
                              className="rounded border-gray-300"
                            />
                            <span className="text-xs text-gray-600">
                              {savingEmail === u.email ? "..." : "Accès admin"}
                            </span>
                          </label>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

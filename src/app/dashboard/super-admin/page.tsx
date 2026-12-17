"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { RefreshCw, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

type AdminUser = {
  userId: string;
  email: string;
  username?: string;
  name?: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
};

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [accessLoading, setAccessLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [savingEmail, setSavingEmail] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(`/auth/sign-in?callbackUrl=${encodeURIComponent("/dashboard/admin/users")}`);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/me", { cache: "no-store" });
        if (!res.ok) {
          if (!cancelled) { setAuthorized(false); setAccessLoading(false); }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          const isSA = Boolean(data.isSuperAdmin);
          setAuthorized(Boolean(data.authorized) && isSA);
          setIsSuperAdmin(isSA);
          setAccessLoading(false);
        }
      } catch {
        if (!cancelled) { setAuthorized(false); setAccessLoading(false); }
      }
    })();
    return () => { cancelled = true; };
  }, [session, status, router]);

  const fetchUsers = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    if (authorized && isSuperAdmin) fetchUsers();
  }, [authorized, isSuperAdmin, fetchUsers]);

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
    return <div className="page-shell"><p className="text-muted-foreground">Chargement...</p></div>;
  }
  if (!session) return null;
  if (!authorized) {
    return (
      <div className="page-shell">
        <div className="page-card w-full">
          <h1 className="mb-2 text-2xl font-bold">Accès refusé</h1>
          <p className="text-muted-foreground">Cette page est réservée au super-admin.</p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>Retour au tableau de bord</Button>
        </div>
      </div>
    );
  }

  return (
    <main className="page-shell">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Shield className="h-7 w-7 text-blue-600 dark:text-blue-400" />
            Gestion des administrateurs
          </h1>
          <p className="page-description mt-1">
            Donnez ou retirez l&apos;accès admin à un utilisateur. Les super-admins sont définis par{" "}
            <code className="rounded bg-muted px-1 text-foreground">SUPER_ADMIN_EMAIL</code> (plusieurs emails séparés par des virgules).
          </p>
        </div>
      </div>

      <section className="page-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Users className="h-5 w-5" />
            Utilisateurs
          </h2>
          <Button variant="outline" onClick={fetchUsers} disabled={usersLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${usersLoading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
        </div>

        <div className="mb-5 flex flex-col gap-2 sm:flex-row">
          <input
            type="email"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            placeholder="email@exemple.com"
            className="max-w-sm flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
          <Button onClick={addAdminByEmail} disabled={!newAdminEmail.trim() || savingEmail !== null}>
            Ajouter un admin
          </Button>
        </div>

        {usersError && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            {usersError}
          </div>
        )}

        <div className="overflow-x-auto rounded-md border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Pseudo / Nom</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {usersLoading ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Chargement...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Aucun utilisateur trouvé.</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.userId} className="hover:bg-muted/50">
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">{u.username ? `@${u.username}` : u.name || "—"}</td>
                    <td className="px-4 py-3">
                      {u.isSuperAdmin ? (
                        <span className="inline-flex rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-950 dark:text-purple-300">Super-admin</span>
                      ) : u.isAdmin ? (
                        <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">Admin</span>
                      ) : (
                        <span className="text-muted-foreground">Utilisateur</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {u.isSuperAdmin ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <label className="inline-flex cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={u.isAdmin}
                            disabled={savingEmail === u.email}
                            onChange={(e) => toggleAdmin(u, e.target.checked)}
                            className="rounded border-input"
                          />
                          <span className="text-xs text-muted-foreground">{savingEmail === u.email ? "..." : "Accès admin"}</span>
                        </label>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

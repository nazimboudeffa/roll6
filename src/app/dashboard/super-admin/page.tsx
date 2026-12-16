"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
    return <div className="container mx-auto px-4 py-8"><p className="text-muted-foreground">Chargement...</p></div>;
  }
  if (!session) return null;
  if (!authorized) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-xl rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="mb-2 text-2xl font-bold">Accès refusé</h1>
          <p className="text-gray-600">Cette page est réservée au super-admin.</p>
          <Button className="mt-4" onClick={() => router.push("/dashboard")}>Retour au tableau de bord</Button>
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
            Gestion des administrateurs
          </h1>
          <p className="mt-1 text-muted-foreground">
            Donnez ou retirez l&apos;accès admin à un utilisateur. Les super-admins sont définis par{" "}
            <code className="rounded bg-gray-200 px-1">SUPER_ADMIN_EMAIL</code> (plusieurs emails séparés par des virgules).
          </p>
        </div>
        <Link href="/dashboard/export" className="inline-flex items-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground">
          Retour à l&apos;export
        </Link>
      </div>

      <div className="rounded-lg border bg-slate-50 p-6 shadow-md">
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
            className="max-w-sm flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <Button onClick={addAdminByEmail} disabled={!newAdminEmail.trim() || savingEmail !== null}>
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
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Chargement...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">Aucun utilisateur trouvé.</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.userId} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3 text-gray-600">{u.username ? `@${u.username}` : u.name || "—"}</td>
                    <td className="px-4 py-3">
                      {u.isSuperAdmin ? (
                        <span className="inline-flex rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">Super-admin</span>
                      ) : u.isAdmin ? (
                        <span className="inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Admin</span>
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
                          <span className="text-xs text-gray-600">{savingEmail === u.email ? "..." : "Accès admin"}</span>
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
    </div>
  );
}

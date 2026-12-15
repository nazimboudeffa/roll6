"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import TableForm from "@/components/TableForm";
import { CreateTableValues } from "@/lib/validations";
import { toDateTimeLocal } from "@/lib/helpers";
import { updateTable } from "./actions";

export default function EditTablePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const slug = params?.slug as string;

  const [initialValues, setInitialValues] = useState<
    Partial<CreateTableValues> | undefined
  >();
  const [tableId, setTableId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent(
          `/dashboard/tables/edit/${slug ?? ""}`,
        )}`,
      );
      return;
    }

    if (!slug) return;

    const fetchTable = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard/table", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Table introuvable");
        }

        setTableId(data.table._id);
        setInitialValues({
          title: data.table.title,
          category:
            data.table.category === "JDR" ? "Jeu de rôle" : data.table.category,
          game: data.table.game,
          description: data.table.description,
          date: toDateTimeLocal(data.table.date),
          duration:
            typeof data.table.duration === "number"
              ? data.table.duration > 24
                ? Math.max(1, Math.round(data.table.duration / 60))
                : data.table.duration
              : 4,
          location: data.table.location,
          isOnline: Boolean(data.table.isOnline),
          isPrivate: Boolean(data.table.isPrivate),
          maxPlayers: data.table.maxPlayers,
          level: data.table.level,
          price: data.table.price && data.table.price > 0 ? data.table.price : undefined,
          contactUrl: data.table.contactUrl ?? "",
          pollUrl: data.table.pollUrl ?? "",
          status: data.table.status,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur inconnue");
      } finally {
        setLoading(false);
      }
    };

    fetchTable();
  }, [session, status, slug, router]);

  if (status === "loading" || loading) {
    return <div className="p-4 text-center">Chargement de la table...</div>;
  }

  if (!session) return null;

  if (error || !initialValues) {
    return (
      <div className="p-4 text-center text-red-600">
        {error ?? "Table introuvable"}
      </div>
    );
  }

  async function onSubmit(formData: FormData) {
    await updateTable(formData);
    router.push("/table-edited");
  }

  return (
    <main className="m-auto my-10 max-w-4xl space-y-10 px-3">
      <div className="space-y-3 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Modifier la table
        </h1>
        <p className="text-muted-foreground">
          Mettez à jour les informations de votre table.
        </p>
      </div>
      <div className="rounded-lg border p-4 md:p-6">
        <TableForm
          defaultValues={initialValues}
          tableId={tableId}
          submitLabel="Enregistrer les modifications"
          onSubmit={onSubmit}
        />
      </div>
    </main>
  );
}

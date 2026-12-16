"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import TableForm from "@/components/TableForm";
import { CreateTableValues } from "@/lib/validations";
import { createTable } from "./actions";

const defaultValues: Partial<CreateTableValues> = {
  status: "open",
  isPrivate: false,
};

export default function NewTablePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (!session)
      router.replace(
        `/auth/sign-in?callbackUrl=${encodeURIComponent("/tables/new")}`,
      );
  }, [session, status, router]);

  if (status === "loading") return null;
  if (!session) return null;

  async function onSubmit(formData: FormData) {
    await createTable(formData);
    router.push("/table-submitted");
  }

  return (
    <main className="page-shell max-w-4xl space-y-8">
      <div className="page-header text-center">
        <h1 className="page-title">
          Proposer une table
        </h1>
        <p className="page-description">
          Choisissez un jeu, une date et un lieu. Les joueurs pourront réserver
          leur place directement.
        </p>
      </div>
      <div className="page-card">
        <TableForm
          defaultValues={defaultValues}
          submitLabel="Publier la table"
          onSubmit={onSubmit}
        />
      </div>
    </main>
  );
}

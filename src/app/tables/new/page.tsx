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
    <main className="m-auto my-10 max-w-4xl space-y-10 px-3">
      <div className="space-y-3 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
          Proposer une table
        </h1>
        <p className="text-muted-foreground">
          Choisissez un jeu, une date et un lieu. Les joueurs pourront réserver
          leur place directement.
        </p>
      </div>
      <div className="rounded-lg border p-4 md:p-6">
        <TableForm
          defaultValues={defaultValues}
          submitLabel="Publier la table"
          onSubmit={onSubmit}
        />
      </div>
    </main>
  );
}

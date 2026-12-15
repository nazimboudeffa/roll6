"use server";

import { connectDB } from "@/lib/config-db";
import GameTable, { type GameTableDocument } from "@/lib/models/GameTable";
import { auth } from "@/lib/auth";
import { Types } from "mongoose";
import { createTableSchema } from "@/lib/validations";
import { getGameCategory } from "@/lib/games";

export async function updateTable(formData: FormData) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    await connectDB();

    const values = Object.fromEntries(formData.entries());
    const tableId = values._id;

    if (!tableId || typeof tableId !== "string") {
      throw new Error("Identifiant de table manquant");
    }

    const parsed = createTableSchema.safeParse(values);

    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Données invalides");
    }

    const data = parsed.data;

    const knownGameCategory = getGameCategory(data.game);

    if (knownGameCategory && knownGameCategory !== data.category) {
      throw new Error("Le jeu sélectionné ne correspond pas à la catégorie");
    }

    const date = data.date ? new Date(data.date) : undefined;

    if (date && Number.isNaN(date.getTime())) {
      throw new Error("Date invalide");
    }

    const $set: Partial<GameTableDocument> = {
      title: data.title,
      game: data.game,
      category: data.category,
      description: data.description,
      duration: data.duration,
      location: data.location,
      isOnline: data.isOnline,
      isPrivate: data.isPrivate,
      maxPlayers: data.maxPlayers,
      level: data.level,
      price: data.price ?? 0,
      contactUrl: data.contactUrl || undefined,
      pollUrl: data.pollUrl || undefined,
      status: data.status,
    };

    if (date) {
      $set.date = date;
    }

    const result = await GameTable.findOneAndUpdate(
      {
        _id: new Types.ObjectId(tableId),
        userId: new Types.ObjectId(session.user.id),
      },
      date ? { $set } : { $set, $unset: { date: 1 } },
      { new: true },
    );

    if (!result) {
      throw new Error("Table introuvable ou non autorisée");
    }
  } catch (error) {
    console.error("Error updating table:", error);
    throw error;
  }
}

"use server";

import { toSlug } from "@/lib/helpers";
import { nanoid } from "nanoid";
import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { auth } from "@/lib/auth";
import { Types } from "mongoose";
import { createTableSchema } from "@/lib/validations";
import { getGameCategory } from "@/lib/games";

export async function createTable(formData: FormData) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      throw new Error("Utilisateur non authentifié");
    }

    await connectDB();

    const values = Object.fromEntries(formData.entries());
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

    await GameTable.create({
      userId: new Types.ObjectId(session.user.id),
      title: data.title,
      slug: `${toSlug(data.title)}-${nanoid(10)}`,
      game: data.game,
      category: data.category,
      description: data.description,
      ...(date ? { date } : {}),
      duration: data.duration,
      location: data.location,
      isOnline: data.isOnline,
      isPrivate: data.isPrivate,
      maxPlayers: data.maxPlayers,
      players: [],
      level: data.level,
      price: data.price ?? 0,
      contactUrl: data.contactUrl || undefined,
      pollUrl: data.pollUrl || undefined,
      status: data.status,
    });
  } catch (error) {
    console.error("Error creating table:", error);
    throw error;
  }
}

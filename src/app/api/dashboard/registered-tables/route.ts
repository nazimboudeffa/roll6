import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();

    const tables = await GameTable.find({ players: session.user.id })
      .sort({ date: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      tables: tables.map((table) => ({
        _id: table._id.toString(),
        title: table.title,
        slug: table.slug,
        game: table.game,
        date: table.date,
        location: table.location,
        isOnline: table.isOnline,
      })),
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des inscriptions :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

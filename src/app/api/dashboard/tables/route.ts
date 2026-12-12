import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();

    const tables = await GameTable.find({ userId: session.user.id })
      .sort({ date: 1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      tables: tables.map((gameTable) => ({
        _id: gameTable._id.toString(),
        title: gameTable.title,
        slug: gameTable.slug,
        game: gameTable.game,
        category: gameTable.category,
        date: gameTable.date,
        location: gameTable.location,
        maxPlayers: gameTable.maxPlayers,
        playersCount: gameTable.players?.length ?? 0,
        status: gameTable.status,
        isPrivate: Boolean(gameTable.isPrivate),
      })),
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des tables :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const table = await GameTable.findOneAndDelete({
      _id: body.tableId,
      userId: session.user.id,
    });

    if (!table) {
      return NextResponse.json({ error: "Table introuvable" }, { status: 404 });
    }

    return NextResponse.json({ message: "Table supprimée" }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la suppression de la table :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { auth } from "@/lib/auth";
import { Types } from "mongoose";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
    }

    await connectDB();

    const body = await request.json();
    const { slug, action = "join" } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug manquant" }, { status: 400 });
    }

    const gameTable = await GameTable.findOne({ slug });

    if (!gameTable) {
      return NextResponse.json({ error: "Table introuvable" }, { status: 404 });
    }

    const userId = new Types.ObjectId(session.user.id);

    if (String(gameTable.userId) === String(userId)) {
      return NextResponse.json(
        { error: "Vous êtes le meneur de jeu de cette table." },
        { status: 400 },
      );
    }

    if (action === "leave") {
      await GameTable.updateOne(
        { _id: gameTable._id },
        { $pull: { players: userId } },
      );

      const updated = await GameTable.findById(gameTable._id).lean();

      return NextResponse.json(
        {
          isRegistered: false,
          playersCount: updated?.players?.length ?? 0,
          maxPlayers: updated?.maxPlayers ?? gameTable.maxPlayers,
          isFull: (updated?.players?.length ?? 0) >= (updated?.maxPlayers ?? 0),
        },
        { status: 200 },
      );
    }

    const updated = await GameTable.findOneAndUpdate(
      {
        _id: gameTable._id,
        status: "open",
        players: { $ne: userId },
        $expr: { $lt: [{ $size: "$players" }, "$maxPlayers"] },
      },
      { $addToSet: { players: userId } },
      { new: true },
    );

    if (!updated) {
      const current = await GameTable.findById(gameTable._id).lean();
      const playersCount = current?.players?.length ?? 0;
      const maxPlayers = current?.maxPlayers ?? 0;

      let error = "Impossible de rejoindre cette table.";

      if (current?.status !== "open") {
        error = "Les inscriptions sont fermées pour cette table.";
      } else if (playersCount >= maxPlayers) {
        error = "Cette table est complète.";
      } else if (
        (current?.players ?? []).some(
          (playerId) => String(playerId) === String(userId),
        )
      ) {
        error = "Vous êtes déjà inscrit à cette table.";
      }

      return NextResponse.json(
        { error, playersCount, maxPlayers },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        isRegistered: true,
        playersCount: updated.players?.length ?? 0,
        maxPlayers: updated.maxPlayers,
        isFull: (updated.players?.length ?? 0) >= updated.maxPlayers,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}

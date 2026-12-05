import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import Profile from "@/lib/models/Profile";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const body = await request.json();
    const { slug } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug manquant" }, { status: 400 });
    }

    const gameTable = await GameTable.findOne({ slug }).lean();

    if (!gameTable) {
      return NextResponse.json({ error: "Table introuvable" }, { status: 404 });
    }

    const userIds = [gameTable.userId, ...(gameTable.players ?? [])];
    const profiles = await Profile.find({ userId: { $in: userIds } }).lean();
    const profilesByUserId = new Map(
      profiles.map((profile) => [String(profile.userId), profile]),
    );

    const hostProfile = profilesByUserId.get(String(gameTable.userId));

    const table = {
      ...gameTable,
      host: hostProfile
        ? {
            userId: String(hostProfile.userId),
            username: hostProfile.username,
            name: hostProfile.name,
            image: hostProfile.image,
          }
        : {
            userId: String(gameTable.userId),
            name: "Meneur de jeu",
          },
      playerProfiles: (gameTable.players ?? []).map((playerId) => {
        const profile = profilesByUserId.get(String(playerId));
        return profile
          ? {
              userId: String(profile.userId),
              username: profile.username,
              name: profile.name,
              image: profile.image,
            }
          : { userId: String(playerId) };
      }),
    };

    return NextResponse.json({ table }, { status: 200 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}

import { connectDB } from "@/lib/config-db";
import Profile from "@/lib/models/Profile";
import { isUsernameReserved } from "@/lib/reserved-usernames";
import { ObjectId } from "mongodb";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { username, userId } = body;

    if (!username) {
      return NextResponse.json(
        { error: "Le pseudo est requis" },
        { status: 400 },
      );
    }

    if (isUsernameReserved(username)) {
      return NextResponse.json(
        { isAvailable: false, reason: "reserved" },
        { status: 200 },
      );
    }

    const user = await Profile.findOne({ username });

    if (user) {
      if (userId) {
        const id = new ObjectId(userId);

        if (user.userId.equals(id)) {
          // Le pseudo appartient déjà à cet utilisateur
          return NextResponse.json({ isAvailable: true }, { status: 200 });
        }
      }

      // Le pseudo est pris par un autre utilisateur
      return NextResponse.json({ isAvailable: false }, { status: 200 });
    }

    return NextResponse.json({ isAvailable: true }, { status: 200 });
  } catch (error) {
    console.error("Erreur de vérification du pseudo :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

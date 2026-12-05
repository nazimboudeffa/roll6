import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import Profile from "@/lib/models/Profile";

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (username) {
      const profile = await Profile.findOne({ username });

      if (!profile) {
        return NextResponse.json(
          { error: "Profil introuvable" },
          { status: 404 },
        );
      }

      return NextResponse.json({ profile }, { status: 200 });
    }

    const profiles = await Profile.find({});
    return NextResponse.json({ profiles }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la récupération des profils :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/config-db";
import Profile from "@/lib/models/Profile";
import { auth } from "@/lib/auth";
import { ObjectId } from "mongodb";
import { pickEditableProfileFields } from "@/lib/profile-update";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    if (!session.user.id) {
      return NextResponse.json(
        { error: "Identifiant utilisateur introuvable" },
        { status: 403 },
      );
    }

    const body = await request.json();
    // Liste blanche : seuls les champs éditables du profil sont pris en
    // compte, ce qui bloque toute escalade de privilège (isAdmin,
    // opérateurs MongoDB…).
    const safeBody = pickEditableProfileFields(body);

    await connectDB();

    const userId = new ObjectId(session.user.id);

    const profile = await Profile.findOneAndUpdate(
      { userId },
      { $set: { ...safeBody, userId } },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de l'enregistrement du profil :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    if (!session.user.id) {
      return NextResponse.json(
        { error: "Identifiant utilisateur introuvable" },
        { status: 403 },
      );
    }

    await connectDB();

    const userId = new ObjectId(session.user.id);
    const profile = await Profile.findOne({ userId });

    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de la récupération du profil :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

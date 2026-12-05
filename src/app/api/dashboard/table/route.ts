import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { auth } from "@/lib/auth";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();
    const { slug } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug manquant" }, { status: 400 });
    }

    const table = await GameTable.findOne({
      slug,
      userId: session.user.id,
    }).lean();

    if (!table) {
      return NextResponse.json({ error: "Table introuvable" }, { status: 404 });
    }

    return NextResponse.json({ table }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 },
    );
  }
}

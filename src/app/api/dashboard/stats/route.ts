import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/config-db";
import client from "@/lib/db";
import GameTable from "@/lib/models/GameTable";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    await connectDB();

    const today = startOfDay(new Date());
    const upcomingFilter = {
      status: "open",
      $or: [
        { date: { $gte: today } },
        { date: { $exists: false } },
        { date: null },
      ],
    };
    const dbName = process.env.MONGODB_DB || undefined;
    const usersCollection = client.db(dbName).collection("users");

    const [members, tables, openTables, upcomingTables, registrationCounts] =
      await Promise.all([
        usersCollection.countDocuments(),
        GameTable.countDocuments(),
        GameTable.countDocuments({ status: "open" }),
        GameTable.countDocuments(upcomingFilter),
        GameTable.aggregate<{ registrations: number }>([
          {
            $group: {
              _id: null,
              registrations: {
                $sum: { $size: { $ifNull: ["$players", []] } },
              },
            },
          },
        ]),
      ]);

    return NextResponse.json({
      members,
      tables,
      openTables,
      upcomingTables,
      registrations: registrationCounts[0]?.registrations ?? 0,
    });
  } catch (error) {
    console.error("GET /api/dashboard/stats error", error);
    return NextResponse.json(
      { error: "Erreur lors du chargement des statistiques." },
      { status: 500 },
    );
  }
}

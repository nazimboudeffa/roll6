import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { startOfDay } from "date-fns";
import { NextResponse, NextRequest } from "next/server";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { page = 1, tablesPerPage = 8, includePast = false, ...filters } = body;

    const skip = (page - 1) * tablesPerPage;

    const mongoFilters: Record<string, unknown> = {
      // Les tables privées restent accessibles par URL, mais pas dans la liste publique.
      isPrivate: { $ne: true },
    };

    if (filters.title) {
      mongoFilters.title = { $regex: escapeRegex(filters.title), $options: "i" };
    }
    if (filters.game && filters.game !== "Tous les jeux") {
      mongoFilters.game = filters.game;
    }
    if (filters.category && filters.category !== "Toutes") {
      const normalizedCategory =
        filters.category === "JDR" ? "Jeu de rôle" : filters.category;
      mongoFilters.category =
        normalizedCategory === "Jeu de rôle"
          ? { $in: ["Jeu de rôle", "JDR"] }
          : normalizedCategory;
    }
    if (filters.location) {
      mongoFilters.location = {
        $regex: escapeRegex(filters.location),
        $options: "i",
      };
    }
    if (filters.status && filters.status !== "all") {
      mongoFilters.status = filters.status;
    }
    if (!includePast) {
      const today = startOfDay(new Date());
      mongoFilters.$or = [
        { date: { $gte: today } },
        { date: { $exists: false } },
        { date: null },
      ];
    }

    const tables = await GameTable.find(mongoFilters)
      .sort({ date: 1, createdAt: -1 })
      .skip(skip)
      .limit(tablesPerPage)
      .lean();

    const totalTables = await GameTable.countDocuments(mongoFilters);

    return NextResponse.json(
      { tables, total: totalTables },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error", error }, { status: 500 });
  }
}

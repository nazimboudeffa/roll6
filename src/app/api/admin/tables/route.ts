import { NextRequest, NextResponse } from "next/server";
import { startOfDay } from "date-fns";
import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { getAdminAccess } from "@/lib/admin-auth";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const access = await getAdminAccess();
  if (!access.authorized) {
    return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const q = (searchParams.get("q") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const game = (searchParams.get("game") || "").trim();
    const location = (searchParams.get("location") || "").trim();
    const status = (searchParams.get("status") || "").trim();
    const level = (searchParams.get("level") || "").trim();
    const isOnline = searchParams.get("isOnline"); // "true" | "false" | null
    const isPrivate = searchParams.get("isPrivate");
    const dateFrom = (searchParams.get("dateFrom") || "").trim();
    const dateTo = (searchParams.get("dateTo") || "").trim();
    const includePast = searchParams.get("includePast") === "true";

    const mongoFilters: Record<string, unknown> = {};

    if (q) {
      const rx = { $regex: escapeRegex(q), $options: "i" };
      mongoFilters.$and = [
        {
          $or: [{ title: rx }, { description: rx }, { game: rx }, { location: rx }],
        },
      ];
    }
    if (category && category !== "all") {
      const normalized = category === "JDR" ? "Jeu de rôle" : category;
      mongoFilters.category =
        normalized === "Jeu de rôle"
          ? { $in: ["Jeu de rôle", "JDR"] }
          : normalized;
    }
    if (game) mongoFilters.game = { $regex: `^${escapeRegex(game)}$`, $options: "i" };
    if (location) mongoFilters.location = { $regex: escapeRegex(location), $options: "i" };
    if (status && status !== "all") mongoFilters.status = status;
    if (level && level !== "all") mongoFilters.level = level;
    if (isOnline === "true") mongoFilters.isOnline = true;
    if (isOnline === "false") mongoFilters.isOnline = false;
    if (isPrivate === "true") mongoFilters.isPrivate = true;
    if (isPrivate === "false") mongoFilters.isPrivate = false;

    const dateFilter: Record<string, Date> = {};
    if (dateFrom) {
      const d = new Date(dateFrom);
      if (!Number.isNaN(d.getTime())) dateFilter.$gte = startOfDay(d);
    }
    if (dateTo) {
      const d = new Date(dateTo);
      if (!Number.isNaN(d.getTime())) {
        const end = new Date(d);
        end.setHours(23, 59, 59, 999);
        dateFilter.$lte = end;
      }
    }
    if (Object.keys(dateFilter).length > 0) {
      mongoFilters.date = dateFilter;
    } else if (!includePast) {
      const today = startOfDay(new Date());
      const existingAnd = (mongoFilters.$and as unknown[]) || [];
      mongoFilters.$and = [
        ...existingAnd,
        { $or: [{ date: { $gte: today } }, { date: { $exists: false } }, { date: null }] },
      ];
    }

    const tables = await GameTable.find(mongoFilters)
      .sort({ date: 1, createdAt: -1 })
      .lean();

    const rows = tables.map((t) => ({
      _id: String(t._id),
      slug: t.slug,
      title: t.title,
      game: t.game,
      category: t.category,
      description: t.description,
      date: t.date ? new Date(t.date).toISOString() : null,
      duration: t.duration,
      location: t.location,
      isOnline: t.isOnline,
      isPrivate: t.isPrivate,
      maxPlayers: t.maxPlayers,
      playersCount: Array.isArray(t.players) ? t.players.length : 0,
      level: t.level,
      contactUrl: t.contactUrl || "",
      pollUrl: t.pollUrl || "",
      status: t.status,
      createdAt: t.createdAt ? new Date(t.createdAt).toISOString() : null,
      updatedAt: t.updatedAt ? new Date(t.updatedAt).toISOString() : null,
    }));

    return NextResponse.json({ tables: rows, total: rows.length });
  } catch (error) {
    console.error("GET /api/admin/tables error", error);
    return NextResponse.json(
      { message: "Erreur lors de la récupération des tables." },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { startOfDay } from "date-fns";
import { connectDB } from "@/lib/config-db";
import GameTable from "@/lib/models/GameTable";
import { getAdminAccess } from "@/lib/admin-auth";
import { tableStatusLabels } from "@/lib/table-options";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildFilters(searchParams: URLSearchParams) {
  const q = (searchParams.get("q") || "").trim();
  const category = (searchParams.get("category") || "").trim();
  const game = (searchParams.get("game") || "").trim();
  const location = (searchParams.get("location") || "").trim();
  const status = (searchParams.get("status") || "").trim();
  const level = (searchParams.get("level") || "").trim();
  const isOnline = searchParams.get("isOnline");
  const isPrivate = searchParams.get("isPrivate");
  const dateFrom = (searchParams.get("dateFrom") || "").trim();
  const dateTo = (searchParams.get("dateTo") || "").trim();
  const includePast = searchParams.get("includePast") === "true";

  const mongoFilters: Record<string, unknown> = {};

  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    mongoFilters.$and = [
      { $or: [{ title: rx }, { description: rx }, { game: rx }, { location: rx }] },
    ];
  }
  if (category && category !== "all") {
    const normalized = category === "JDR" ? "Jeu de rôle" : category;
    mongoFilters.category =
      normalized === "Jeu de rôle" ? { $in: ["Jeu de rôle", "JDR"] } : normalized;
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

  return mongoFilters;
}

function fmtDate(value?: Date | string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

export async function GET(request: NextRequest) {
  const access = await getAdminAccess();
  if (!access.authorized) {
    return NextResponse.json({ message: "Non autorisé" }, { status: 401 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const filters = buildFilters(searchParams);

    const tables = await GameTable.find(filters)
      .sort({ date: 1, createdAt: -1 })
      .lean();

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Roll6 Admin";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Tables", {
      views: [{ state: "frozen", ySplit: 1 }],
    });

    sheet.columns = [
      { header: "ID", key: "id", width: 26 },
      { header: "Titre", key: "title", width: 36 },
      { header: "Slug", key: "slug", width: 32 },
      { header: "Jeu", key: "game", width: 28 },
      { header: "Catégorie", key: "category", width: 16 },
      { header: "Statut", key: "status", width: 12 },
      { header: "Niveau", key: "level", width: 16 },
      { header: "Date", key: "date", width: 20 },
      { header: "Durée (h)", key: "duration", width: 10 },
      { header: "Lieu", key: "location", width: 28 },
      { header: "En ligne", key: "isOnline", width: 10 },
      { header: "Privée", key: "isPrivate", width: 10 },
      { header: "Places max", key: "maxPlayers", width: 12 },
      { header: "Inscrits", key: "playersCount", width: 10 },
      { header: "Contact URL", key: "contactUrl", width: 36 },
      { header: "Sondage URL", key: "pollUrl", width: 36 },
      { header: "Créée le", key: "createdAt", width: 20 },
      { header: "Mise à jour", key: "updatedAt", width: 20 },
      { header: "Description", key: "description", width: 60 },
    ];

    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1F2937" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };
    headerRow.height = 22;

    for (const t of tables) {
      const statusLabel =
        tableStatusLabels[t.status as keyof typeof tableStatusLabels] || t.status;
      sheet.addRow({
        id: String(t._id),
        title: t.title,
        slug: t.slug,
        game: t.game,
        category: t.category,
        status: statusLabel,
        level: t.level,
        date: fmtDate(t.date as Date | null),
        duration: t.duration,
        location: t.location,
        isOnline: t.isOnline ? "Oui" : "Non",
        isPrivate: t.isPrivate ? "Oui" : "Non",
        maxPlayers: t.maxPlayers,
        playersCount: Array.isArray(t.players) ? t.players.length : 0,
        contactUrl: t.contactUrl || "",
        pollUrl: t.pollUrl || "",
        createdAt: fmtDate(t.createdAt as Date | null),
        updatedAt: fmtDate(t.updatedAt as Date | null),
        description: t.description || "",
      });
    }

    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: sheet.columns.length },
    };

    sheet.eachRow((row, rowNumber) => {
      row.alignment = { vertical: "top", wrapText: true };
      if (rowNumber > 1 && rowNumber % 2 === 0) {
        row.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF9FAFB" },
        };
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const body = new Uint8Array(buffer as ArrayBuffer);
    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `roll6-tables-${timestamp}.xlsx`;

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(body.byteLength),
      },
    });
  } catch (error) {
    console.error("GET /api/admin/export error", error);
    return NextResponse.json(
      { message: "Erreur lors de l'export." },
      { status: 500 },
    );
  }
}

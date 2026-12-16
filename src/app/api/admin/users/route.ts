import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { connectDB } from "@/lib/config-db";
import { getAdminAccess } from "@/lib/admin-auth";
import client from "@/lib/db";
import { isSuperAdminEmail } from "@/lib/admin";

type ListedUser = {
  userId: string;
  email: string;
  username?: string;
  name?: string;
  isAdmin: boolean;
  isSuperAdmin: boolean;
};

function getDb() {
  // `client` is a MongoClient (used by the Auth adapter)
  const dbName = process.env.MONGODB_DB || undefined;
  return dbName ? client.db(dbName) : client.db();
}

export async function GET() {
  const access = await getAdminAccess();
  if (!access.authorized || !access.isSuperAdmin) {
    return NextResponse.json({ message: "Non autorisÃƒÆ’Ã‚Â©" }, { status: 403 });
  }

  try {
    await connectDB(); // ensure app DB connection is available
    const db = getDb();
    const usersCol = db.collection("users");
    const profilesCol = db.collection("profiles");

    const users = await usersCol
      .find({}, { projection: { email: 1, name: 1 } })
      .toArray();

    const profiles = await profilesCol
      .find({}, { projection: { userId: 1, username: 1, name: 1, isAdmin: 1 } })
      .toArray();

    const profileByUserId = new Map<string, Record<string, unknown>>(

      profiles.map((p) => [String(p.userId), p]),

    );

    const result: ListedUser[] = users
      .filter((u) => typeof u.email === "string" && u.email)
      .map((u) => {
        const id = String(u._id);
        const profile = profileByUserId.get(id);
        const email = String(u.email);
        return {
          userId: id,
          email,
          username: typeof profile?.username === "string" ? profile.username : undefined,
          name:
            (typeof profile?.name === "string" ? profile.name : undefined) ||
            (typeof u.name === "string" ? u.name : undefined),
          isAdmin: Boolean(profile?.isAdmin),
          isSuperAdmin: isSuperAdminEmail(email),
        };
      })
      .sort((a: ListedUser, b: ListedUser) => a.email.localeCompare(b.email, "fr"));

    return NextResponse.json({ users: result });
  } catch (error) {
    console.error("GET /api/admin/users error", error);
    return NextResponse.json(
      { message: "Erreur lors du chargement des utilisateurs." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const access = await getAdminAccess();
  if (!access.authorized || !access.isSuperAdmin) {
    return NextResponse.json({ message: "Non autorisÃƒÆ’Ã‚Â©" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const isAdmin = Boolean(body?.isAdmin);

    if (!email) {
      return NextResponse.json({ message: "Email requis." }, { status: 400 });
    }

    if (isSuperAdminEmail(email)) {
      return NextResponse.json(
        { message: "Cet utilisateur est super-admin via SUPER_ADMIN_EMAIL." },
        { status: 400 },
      );
    }

    const db = getDb();
    const usersCol = db.collection("users");
    const profilesCol = db.collection("profiles");

    const user = await usersCol.findOne({ email }, { projection: { _id: 1, email: 1 } });

    if (!user) {
      return NextResponse.json(
        { message: "Aucun utilisateur trouvÃƒÆ’Ã‚Â© avec cet email." },
        { status: 404 },
      );
    }

    const userId = new ObjectId(String(user._id));
    const now = new Date();

    await profilesCol.updateOne(
      { userId },
      {
        $set: { isAdmin, updatedAt: now },
        $setOnInsert: {
          userId,
          username: `user_${String(user._id).slice(-6)}`,
          name: email.split("@")[0],
          bio: "",
          favoriteGames: [],
          experience: "DÃƒÆ’Ã‚Â©butant",
          createdAt: now,
        },
      },
      { upsert: true },
    );

    return NextResponse.json({
      ok: true,
      user: {
        userId: String(user._id),
        email,
        isAdmin,
      },
    });
  } catch (error) {
    console.error("POST /api/admin/users error", error);
    return NextResponse.json(
      { message: "Erreur lors de la mise ÃƒÆ’Ã‚Â  jour." },
      { status: 500 },
    );
  }
}

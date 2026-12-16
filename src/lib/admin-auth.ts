import { auth } from "@/lib/auth";
import { isSuperAdminEmail } from "@/lib/admin";
import { connectDB } from "@/lib/config-db";
import mongoose from "mongoose";
import { ObjectId } from "mongodb";

export type AdminAccess = {
  authorized: boolean;
  isSuperAdmin: boolean;
  userId: string | null;
  email: string | null;
};

export async function getAdminAccess(): Promise<AdminAccess> {
  const session = await auth();
  const email = session?.user?.email ?? null;
  const userId = session?.user?.id ?? null;

  if (!userId || !email) {
    return { authorized: false, isSuperAdmin: false, userId: null, email: null };
  }

  const superAdmin = isSuperAdminEmail(email);
  if (superAdmin) {
    return { authorized: true, isSuperAdmin: true, userId, email };
  }

  await connectDB();
  const db = mongoose.connection.db;
  if (!db) {
    return { authorized: false, isSuperAdmin: false, userId, email };
  }

  const userObjectId = ObjectId.isValid(userId) ? new ObjectId(userId) : null;
  const profile = await db.collection("profiles").findOne(
    {
      $or: [
        ...(userObjectId ? [{ userId: userObjectId }] : []),
        { userId },
      ],
    },
    { projection: { isAdmin: 1 } },
  );

  return {
    authorized: Boolean(profile?.isAdmin),
    isSuperAdmin: false,
    userId,
    email,
  };
}

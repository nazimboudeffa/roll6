import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/admin-auth";
import { getAdminEmails } from "@/lib/admin";

export async function GET() {
  const access = await getAdminAccess();
  if (!access.authorized) {
    return NextResponse.json({ authorized: false }, { status: 401 });
  }
  return NextResponse.json({
    authorized: true,
    isSuperAdmin: access.isSuperAdmin,
    email: access.email,
    configuredSuperAdmins: access.isSuperAdmin ? getAdminEmails() : undefined,
  });
}

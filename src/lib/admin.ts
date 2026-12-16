export function getAdminEmails(): string[] {
  const raw = process.env.SUPER_ADMIN_EMAIL || "";
  // Supports several formats: comma, semicolon, whitespace or newlines.
  return raw
    .split(/[,;\s]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const admins = getAdminEmails();
  return admins.includes(email.trim().toLowerCase());
}

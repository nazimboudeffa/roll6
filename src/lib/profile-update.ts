// Champs du profil qu'un utilisateur peut modifier lui-même.
// Tout le reste (isAdmin, userId, _id, opérateurs MongoDB…) est ignoré.
const EDITABLE_PROFILE_FIELDS = [
  "username",
  "name",
  "website",
  "bio",
  "experience",
  "image",
] as const;

export function pickEditableProfileFields(
  body: unknown,
): Record<string, unknown> {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {};
  }
  const source = body as Record<string, unknown>;
  const safe: Record<string, unknown> = {};

  for (const field of EDITABLE_PROFILE_FIELDS) {
    const value = source[field];
    if (typeof value === "string") {
      safe[field] = value;
    }
  }

  if (
    Array.isArray(source.favoriteGames) &&
    source.favoriteGames.every((game) => typeof game === "string")
  ) {
    safe.favoriteGames = source.favoriteGames;
  }

  return safe;
}

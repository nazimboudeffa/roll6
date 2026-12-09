import { NextRequest, NextResponse } from "next/server";
import citiesList from "@/lib/cities-list";

const MAX_RESULTS = 8;

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ł/g, "l")
    .replace(/đ/g, "d");
}

function formatCity(city: (typeof citiesList)[number]) {
  const parts = [city.name];
  const normalizedName = city.name.toLowerCase();

  if (city.subcountry && city.subcountry.toLowerCase() !== normalizedName) {
    parts.push(city.subcountry);
  }

  if (
    city.country &&
    !parts.some((part) => part.toLowerCase() === city.country.toLowerCase())
  ) {
    parts.push(city.country);
  }

  return parts.join(", ");
}

export function GET(request: NextRequest) {
  const query = normalize(request.nextUrl.searchParams.get("q")?.trim() ?? "");

  if (!query) {
    return NextResponse.json({ cities: [] });
  }

  const words = query.split(/\s+/).filter(Boolean);
  const firstWord = words[0];
  const matches: { label: string; score: number; nameLength: number }[] = [];

  for (const city of citiesList) {
    const name = normalize(city.name);
    const subcountry = normalize(city.subcountry ?? "");
    const country = normalize(city.country);
    const haystack = `${name} ${subcountry} ${country}`;

    if (!words.every((word) => haystack.includes(word))) continue;

    let score: number;
    if (name === query) {
      score = 0;
    } else if (name.startsWith(query)) {
      score = 1;
    } else if (name.startsWith(firstWord)) {
      score = 2;
    } else if (subcountry.startsWith(firstWord)) {
      score = 3;
    } else if (country.startsWith(firstWord)) {
      score = 4;
    } else {
      continue;
    }

    matches.push({
      label: formatCity(city),
      score,
      nameLength: city.name.length,
    });
  }

  matches.sort(
    (a, b) =>
      a.score - b.score ||
      a.nameLength - b.nameLength ||
      a.label.localeCompare(b.label, "fr"),
  );

  const seen = new Set<string>();
  const cities: string[] = [];

  for (const match of matches) {
    if (seen.has(match.label)) continue;

    seen.add(match.label);
    cities.push(match.label);

    if (cities.length >= MAX_RESULTS) break;
  }

  return NextResponse.json({ cities });
}

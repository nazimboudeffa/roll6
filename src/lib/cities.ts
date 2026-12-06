import citiesData from "./cities-list";

/** Noms de villes uniques utilisés pour l'autocomplétion du lieu des tables. */
export const cityNames: string[] = Array.from(
  new Set(citiesData.map((city) => city.name)),
).sort((a, b) => a.localeCompare(b, "fr"));

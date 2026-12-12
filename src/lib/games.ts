export const gameCategories = ["Jeu de rôle", "Jeu de société"] as const;

export type GameCategory = (typeof gameCategories)[number];

const legacyCategoryAliases: Record<string, GameCategory> = {
  JDR: "Jeu de rôle",
};

export function normalizeGameCategory(
  category: string | undefined | null,
): GameCategory | "" | undefined {
  if (!category) return (category ?? undefined) as "" | undefined;
  if ((gameCategories as readonly string[]).includes(category)) {
    return category as GameCategory;
  }
  return legacyCategoryAliases[category] ?? (category as GameCategory);
}

export interface GameOption {
  name: string;
  category: GameCategory;
}

/**
 * Catalogue de jeux proposé aux meneurs de jeu.
 * Pour ajouter un jeu, il suffit d'ajouter une entrée ici.
 */
export const games: GameOption[] = [
  // Jeux de rôle
  { name: "Donjons & Dragons 5e", category: "Jeu de rôle" },
  { name: "Donjons & Dragons 2024", category: "Jeu de rôle" },
  { name: "Pathfinder 2e", category: "Jeu de rôle" },
  { name: "L'Appel de Cthulhu 7e", category: "Jeu de rôle" },
  { name: "Warhammer Fantasy Roleplay", category: "Jeu de rôle" },
  { name: "Vampire : La Mascarade", category: "Jeu de rôle" },
  { name: "Chroniques Oubliées Fantasy", category: "Jeu de rôle" },
  { name: "Chroniques Oubliées Contemporain", category: "Jeu de rôle" },
  { name: "Le Donjon de Naheulbeuk", category: "Jeu de rôle" },
  { name: "Star Wars : Aux Confins de l'Empire", category: "Jeu de rôle" },
  { name: "Cyberpunk RED", category: "Jeu de rôle" },
  { name: "Alien : Le Jeu de Rôle", category: "Jeu de rôle" },
  { name: "Blades in the Dark", category: "Jeu de rôle" },
  { name: "Dungeon World", category: "Jeu de rôle" },
  { name: "Shadowrun", category: "Jeu de rôle" },
  { name: "Deadlands", category: "Jeu de rôle" },
  { name: "Numenera", category: "Jeu de rôle" },
  { name: "Les Lames du Cardinal", category: "Jeu de rôle" },
  { name: "Capharnaüm", category: "Jeu de rôle" },
  { name: "Polaris", category: "Jeu de rôle" },
  { name: "Ryuutama", category: "Jeu de rôle" },
  { name: "Monster of the Week", category: "Jeu de rôle" },
  { name: "Avatar Legends", category: "Jeu de rôle" },
  { name: "The One Ring", category: "Jeu de rôle" },
  { name: "Tales from the Loop", category: "Jeu de rôle" },
  { name: "Vaesen", category: "Jeu de rôle" },
  { name: "Delta Green", category: "Jeu de rôle" },
  { name: "Mörk Borg", category: "Jeu de rôle" },
  { name: "Fabula Ultima", category: "Jeu de rôle" },
  { name: "Kids on Bikes", category: "Jeu de rôle" },

  // Jeux de société
  { name: "Catan", category: "Jeu de société" },
  { name: "Carcassonne", category: "Jeu de société" },
  { name: "Les Aventuriers du Rail", category: "Jeu de société" },
  { name: "7 Wonders", category: "Jeu de société" },
  { name: "Dixit", category: "Jeu de société" },
  { name: "Pandémie", category: "Jeu de société" },
  { name: "Terraforming Mars", category: "Jeu de société" },
  { name: "Azul", category: "Jeu de société" },
  { name: "Splendor", category: "Jeu de société" },
  { name: "Wingspan", category: "Jeu de société" },
  { name: "Agricola", category: "Jeu de société" },
  { name: "Puerto Rico", category: "Jeu de société" },
  { name: "Kingdomino", category: "Jeu de société" },
  { name: "Five Tribes", category: "Jeu de société" },
  { name: "Le Trône de Fer : Le Jeu de Plateau", category: "Jeu de société" },
  { name: "Horreur à Arkham", category: "Jeu de société" },
  { name: "Les Demeures de l'Épouvante", category: "Jeu de société" },
  { name: "Clank!", category: "Jeu de société" },
  { name: "Mysterium", category: "Jeu de société" },
  { name: "Time's Up!", category: "Jeu de société" },
  { name: "Code Names", category: "Jeu de société" },
  { name: "Loup-Garou de Thiercelieux", category: "Jeu de société" },
  { name: "Insider", category: "Jeu de société" },
  { name: "The Crew", category: "Jeu de société" },
  { name: "Cascadia", category: "Jeu de société" },
  { name: "Root", category: "Jeu de société" },
  { name: "Scythe", category: "Jeu de société" },
  { name: "Gloomhaven", category: "Jeu de société" },
  { name: "Les Châteaux de Bourgogne", category: "Jeu de société" },
  { name: "Dominion", category: "Jeu de société" },
  { name: "Star Realms", category: "Jeu de société" },
  { name: "Marvel Champions", category: "Jeu de société" },
  { name: "Ark Nova", category: "Jeu de société" },
  { name: "Brass : Birmingham", category: "Jeu de société" },
  { name: "Spirit Island", category: "Jeu de société" },
  { name: "Dune : Imperium", category: "Jeu de société" },
  { name: "Heat : Pedal to the Metal", category: "Jeu de société" },
  { name: "Skyjo", category: "Jeu de société" },
  { name: "Trio", category: "Jeu de société" },
  { name: "Faraway", category: "Jeu de société" },
  { name: "The Mind", category: "Jeu de société" },
  { name: "Just One", category: "Jeu de société" },
  { name: "TTMC", category: "Jeu de société" },
  { name: "Galaxy Trucker", category: "Jeu de société" },
  { name: "Zombicide", category: "Jeu de société" },
  { name: "Talisman", category: "Jeu de société" },
  { name: "HeroQuest", category: "Jeu de société" },
  { name: "Andor", category: "Jeu de société" },
  { name: "Unlock!", category: "Jeu de société" },
  { name: "Sherlock Holmes Détective Conseil", category: "Jeu de société" },
];

export const gameNames = games.map((game) => game.name);

export function getGamesByCategory(category: GameCategory | "" | undefined) {
  const normalized = normalizeGameCategory(category);
  if (!normalized) return games;
  return games.filter((game) => game.category === normalized);
}

export function getGameCategory(name: string): GameCategory | undefined {
  return games.find((game) => game.name === name)?.category;
}

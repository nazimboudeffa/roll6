export const gameCategories = ["JDR", "Jeu de société"] as const;

export type GameCategory = (typeof gameCategories)[number];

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
  { name: "Donjons & Dragons 5e", category: "JDR" },
  { name: "Donjons & Dragons 2024", category: "JDR" },
  { name: "Pathfinder 2e", category: "JDR" },
  { name: "L'Appel de Cthulhu 7e", category: "JDR" },
  { name: "Warhammer Fantasy Roleplay", category: "JDR" },
  { name: "Vampire : La Mascarade", category: "JDR" },
  { name: "Chroniques Oubliées Fantasy", category: "JDR" },
  { name: "Chroniques Oubliées Contemporain", category: "JDR" },
  { name: "Le Donjon de Naheulbeuk", category: "JDR" },
  { name: "Star Wars : Aux Confins de l'Empire", category: "JDR" },
  { name: "Cyberpunk RED", category: "JDR" },
  { name: "Alien : Le Jeu de Rôle", category: "JDR" },
  { name: "Blades in the Dark", category: "JDR" },
  { name: "Dungeon World", category: "JDR" },
  { name: "Shadowrun", category: "JDR" },
  { name: "Deadlands", category: "JDR" },
  { name: "Numenera", category: "JDR" },
  { name: "Les Lames du Cardinal", category: "JDR" },
  { name: "Capharnaüm", category: "JDR" },
  { name: "Polaris", category: "JDR" },
  { name: "Ryuutama", category: "JDR" },
  { name: "Monster of the Week", category: "JDR" },
  { name: "Avatar Legends", category: "JDR" },
  { name: "The One Ring", category: "JDR" },
  { name: "Tales from the Loop", category: "JDR" },
  { name: "Vaesen", category: "JDR" },
  { name: "Delta Green", category: "JDR" },
  { name: "Mörk Borg", category: "JDR" },
  { name: "Fabula Ultima", category: "JDR" },
  { name: "Kids on Bikes", category: "JDR" },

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
  if (!category) return games;
  return games.filter((game) => game.category === category);
}

export function getGameCategory(name: string): GameCategory | undefined {
  return games.find((game) => game.name === name)?.category;
}

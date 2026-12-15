import type { GameCategory } from "@/lib/games";
import type { TableLevel, TableStatus } from "@/lib/table-options";

export interface TablePlayerProfile {
  userId: string;
  username?: string;
  name?: string;
  image?: string;
}

export interface TableHostProfile {
  userId: string;
  username?: string;
  name?: string;
  image?: string;
}

interface GameTable {
  _id: string;
  userId: string;
  slug: string;
  title: string;
  game: string;
  category: GameCategory;
  description: string;
  date?: string | Date;
  duration: number;
  location: string;
  isOnline: boolean;
  isPrivate?: boolean;
  maxPlayers: number;
  players: string[];
  playerProfiles?: TablePlayerProfile[];
  host?: TableHostProfile;
  level: TableLevel;
  price?: number;
  contactUrl?: string;
  pollUrl?: string;
  status: TableStatus;
  createdAt: Date;
  updatedAt?: Date;
}

export default GameTable;

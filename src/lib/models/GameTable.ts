import mongoose, { Model, Schema, Types, models } from "mongoose";
import { gameCategories, type GameCategory } from "@/lib/games";
import {
  tableLevels,
  tableStatuses,
  type TableLevel,
  type TableStatus,
} from "@/lib/table-options";

export interface GameTableDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  slug: string;
  game: string;
  category: GameCategory;
  description: string;
  date: Date;
  duration: number;
  location: string;
  isOnline: boolean;
  isPrivate: boolean;
  maxPlayers: number;
  players: Types.ObjectId[];
  level: TableLevel;
  price?: number;
  contactUrl?: string;
  pollUrl?: string;
  status: TableStatus;
  createdAt: Date;
  updatedAt: Date;
}

const gameTableSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    game: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: gameCategories,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 4,
    },
    location: {
      type: String,
      required: true,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    maxPlayers: {
      type: Number,
      required: true,
      min: 1,
    },
    players: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    level: {
      type: String,
      enum: tableLevels,
      default: "Tous niveaux",
    },
    price: {
      type: Number,
      min: 0,
      default: 0,
    },
    contactUrl: {
      type: String,
      required: false,
    },
    pollUrl: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      enum: tableStatuses,
      default: "draft",
    },
  },
  { timestamps: true, collection: "tables" },
);

const GameTable: Model<GameTableDocument> =
  (models.GameTable as Model<GameTableDocument>) ||
  mongoose.model<GameTableDocument>("GameTable", gameTableSchema);

export default GameTable;

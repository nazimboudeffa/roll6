import { z } from "zod";
import { gameNames } from "./games";

const requiredString = z.string().min(1, "Requis");

const numberFromForm = (fallback: number) =>
  z.preprocess(
    (val) =>
      val === "" || val === undefined || val === null ? fallback : Number(val),
    z.number().int(),
  );

export const createTableSchema = z.object({
  title: requiredString
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(120, "Le titre ne peut pas dépasser 120 caractères"),
  category: z.preprocess(
    (val) => (val === "JDR" ? "Jeu de rôle" : val),
    z.enum(["Jeu de rôle", "Jeu de société"]),
  ),
  game: requiredString
    .max(120)
    .refine((value) => gameNames.includes(value), {
      message: "Choisissez un jeu dans la liste",
    }),
  description: z
    .string()
    .min(10, "Décrivez votre table en au moins 10 caractères")
    .max(2000, "La description ne peut pas dépasser 2000 caractères"),
  date: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : val),
    z
      .string()
      .refine(
        (value) => !Number.isNaN(new Date(value).getTime()),
        "Date invalide",
      )
      .optional(),
  ),
  duration: numberFromForm(4).pipe(
    z
      .number()
      .int()
      .min(1, "La durée doit être d'au moins 1 heure")
      .max(24, "La durée ne peut pas dépasser 24 heures"),
  ),
  location: requiredString.max(150, "Le lieu est trop long"),
  isOnline: z
    .preprocess(
      (val) => val === true || val === "true" || val === "on",
      z.boolean(),
    )
    .default(false),
  isPrivate: z
    .preprocess(
      (val) => val === true || val === "true" || val === "on",
      z.boolean(),
    )
    .default(false),
  maxPlayers: numberFromForm(4).pipe(
    z.number().int().min(1, "Il faut au moins une place").max(50),
  ),
  level: z.enum(["Tous niveaux", "Débutant", "Intermédiaire", "Expert"]),
  price: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z
      .number()
      .int()
      .min(0, "Le prix ne peut pas être négatif")
      .max(9999)
      .optional(),
  ),
  contactUrl: z
    .union([z.string().url("Doit être une URL valide"), z.literal("")])
    .optional(),
  pollUrl: z
    .union([
      z.string().url("Doit être une URL valide (https://...)"),
      z.literal(""),
    ])
    .optional(),
  status: z.enum(["open", "closed", "draft"]),
});

export type CreateTableValues = z.infer<typeof createTableSchema>;

export const tableFilterSchema = z.object({
  title: z.string().optional(),
  game: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
});

export type TableFilterValues = z.infer<typeof tableFilterSchema>;

export const singInSchema = z.object({
  email: z.string().email(),
});

export const profileSchema = z.object({
  username: requiredString
    .max(20)
    .regex(
      /^\w+$/,
      "Le pseudo ne peut contenir que des lettres, chiffres et underscores",
    ),
  name: requiredString.max(50),
  website: z
    .union([z.string().url("Doit être une URL valide"), z.literal("")])
    .optional(),
  bio: z.string().max(500, "La bio ne peut pas dépasser 500 caractères"),
  favoriteGames: z
    .array(z.string().max(100))
    .max(3, "Vous pouvez choisir 3 jeux maximum"),
  experience: z.enum(["Débutant", "Intermédiaire", "Expert"]),
  image: z.string().optional(),
});

export type ProfileValues = z.infer<typeof profileSchema>;

"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import LoadingButton from "@/components/LoadingButton";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import CityInput from "@/components/CityInput";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateTableValues, createTableSchema } from "@/lib/validations";
import {
  gameCategories,
  getGameCategory,
  getGamesByCategory,
} from "@/lib/games";
import {
  tableLevels,
  tableStatusLabels,
  tableStatuses,
} from "@/lib/table-options";

interface TableFormProps {
  defaultValues?: Partial<CreateTableValues>;
  submitLabel: string;
  onSubmit: (formData: FormData) => Promise<void>;
  tableId?: string;
}

const baseDefaultValues: CreateTableValues = {
  title: "",
  category: "Jeu de rôle",
  game: "",
  description: "",
  date: undefined,
  duration: 4,
  location: "",
  isOnline: false,
  isPrivate: false,
  maxPlayers: 5,
  level: "Tous niveaux",
  price: undefined,
  contactUrl: "",
  pollUrl: "",
  status: "open",
};

export default function TableForm({
  defaultValues,
  submitLabel,
  onSubmit,
  tableId,
}: Readonly<TableFormProps>) {
  const form = useForm<CreateTableValues>({
    resolver: zodResolver(createTableSchema),
    defaultValues: {
      ...baseDefaultValues,
      ...defaultValues,
    },
  });

  const {
    handleSubmit,
    watch,
    control,
    getValues,
    setValue,
    reset,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (defaultValues) {
      reset({
        ...baseDefaultValues,
        ...defaultValues,
      });
    }
  }, [defaultValues, reset]);

  const category = watch("category");

  useEffect(() => {
    const currentGame = getValues("game");
    const currentGameCategory = currentGame ? getGameCategory(currentGame) : undefined;
    if (currentGameCategory && currentGameCategory !== category) {
      setValue("game", "");
    }
  }, [category, getValues, setValue]);

  const availableGames = useMemo(
    () => getGamesByCategory(category),
    [category],
  );

  async function submit(values: CreateTableValues) {
    const formData = new FormData();

    if (tableId) {
      formData.append("_id", tableId);
    }

    formData.append("title", values.title);
    formData.append("category", values.category);
    formData.append("game", values.game);
    formData.append("description", values.description);
    // Send an unambiguous UTC instant when a date is set (the datetime-local
    // value is interpreted in the browser's local timezone, avoiding drift).
    formData.append(
      "date",
      values.date ? new Date(values.date).toISOString() : "",
    );
    formData.append("duration", String(values.duration));
    formData.append("location", values.location);
    formData.append("isOnline", String(values.isOnline));
    formData.append("isPrivate", String(values.isPrivate));
    formData.append("maxPlayers", String(values.maxPlayers));
    formData.append("level", values.level);
    if (values.price !== undefined) {
      formData.append("price", String(values.price));
    }
    formData.append("contactUrl", values.contactUrl ?? "");
    formData.append("pollUrl", values.pollUrl ?? "");
    formData.append("status", values.status);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer la table.",
      );
    }
  }

  return (
    <Form {...form}>
      <form
        className="space-y-5"
        noValidate
        onSubmit={handleSubmit(submit)}
      >
        <FormField
          control={control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Titre de la table <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  placeholder="Ex. : La crypte du roi déchu"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            control={control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Catégorie <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir une catégorie" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {gameCategories.map((gameCategory) => (
                      <SelectItem key={gameCategory} value={gameCategory}>
                        {gameCategory}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="game"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Jeu <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? ""}
                    list="table-games"
                    placeholder="Choisir ou saisir un jeu"
                  />
                </FormControl>
                <datalist id="table-games">
                  {availableGames.map((game) => (
                    <option key={game.name} value={game.name} />
                  ))}
                </datalist>
                <p className="text-sm text-muted-foreground">
                  Choisissez un jeu de la liste ou saisissez-en un nouveau.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            control={control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date et heure <span className="font-normal text-muted-foreground">(optionnel)</span></FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="datetime-local"
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(event.target.value || undefined)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Durée (heures) <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
                <FormControl>
                  <Input
                  type="number"
                  min={1}
                  max={24}
                  step={1}
                  inputMode="numeric"
                  className="w-full"
                  value={field.value ?? 4}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value === ""
                        ? ""
                        : Number(event.target.value),
                    )
                  }
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                />
              </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lieu <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
              <FormControl>
                <CityInput
                  {...field}
                  value={field.value ?? ""}
                  placeholder="Commencez à taper une ville..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-3">
          <FormField
            control={control}
            name="isOnline"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center gap-2 space-y-0">
                <FormControl>
                  <input
                    type="checkbox"
                    checked={Boolean(field.value)}
                    onChange={(event) => field.onChange(event.target.checked)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                </FormControl>
                <FormLabel className="!mt-0">Partie en ligne <span className="font-normal text-muted-foreground">(optionnel)</span></FormLabel>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="isPrivate"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <div className="flex flex-row items-center gap-2">
                  <FormControl>
                    <input
                      type="checkbox"
                      checked={Boolean(field.value)}
                      onChange={(event) => field.onChange(event.target.checked)}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                  </FormControl>
                  <FormLabel className="!mt-0">Table privée <span className="font-normal text-muted-foreground">(optionnel)</span></FormLabel>
                </div>
                <p className="pl-6 text-sm text-muted-foreground">
                  Les tables privées n&apos;apparaissent pas dans la liste
                  publique, mais restent accessibles via leur lien.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            control={control}
            name="maxPlayers"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre de places <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={2}
                    max={50}
                    value={field.value ?? 5}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? ""
                          : Number(event.target.value),
                      )
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name="level"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Niveau <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Choisir un niveau" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tableLevels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <FormField
            control={control}
            name="price"
            render={({ field }) => (
              <FormItem className="opacity-60">
                <FormLabel className="text-muted-foreground">Prix par joueur (€) <span className="font-normal">(optionnel)</span></FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={0}
                    placeholder="Gratuit"
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(
                        event.target.value === ""
                          ? undefined
                          : Number(event.target.value),
                      )
                    }
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">
                  Roll6 n&apos;encourage pas à faire payer les tables.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  value={field.value ?? ""}
                  className="min-h-32 resize-none"
                  placeholder="Présentez votre table : ambiance, scénario, niveau attendu, matériel fourni..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="contactUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lien de contact <span className="font-normal text-muted-foreground">(optionnel)</span></FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="url"
                  placeholder="Discord, groupe privé, formulaire..."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="pollUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Lien de sondage <span className="font-normal text-muted-foreground">(optionnel)</span></FormLabel>
              <FormControl>
                <Input
                  {...field}
                  value={field.value ?? ""}
                  type="url"
                  placeholder="https://framadate.org/polls/..."
                />
              </FormControl>
              <p className="text-sm text-muted-foreground">
                Partagez un sondage (ex. Framadate, JDR Ninja, etc.) pour choisir la
                date avec vos joueurs.
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Statut <span className="font-normal text-muted-foreground">(obligatoire)</span></FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un statut" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {tableStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {tableStatusLabels[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <LoadingButton type="submit" loading={isSubmitting}>
          {submitLabel}
        </LoadingButton>
      </form>
    </Form>
  );
}


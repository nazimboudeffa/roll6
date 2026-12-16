"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TableFilterValues } from "@/lib/validations";
import {
  gameCategories,
  getGameCategory,
  getGamesByCategory,
  type GameCategory,
} from "@/lib/games";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import CityInput from "@/components/CityInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface TableFilterSidebarProps {
  defaultValues: TableFilterValues;
}

export default function TableFilterSidebar({
  defaultValues,
}: Readonly<TableFilterSidebarProps>) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultValues.title ?? "");
  const [category, setCategory] = useState(defaultValues.category ?? "");
  const [game, setGame] = useState(defaultValues.game ?? "");
  const [location, setLocation] = useState(defaultValues.location ?? "");

  useEffect(() => {
    setTitle(defaultValues.title ?? "");
    setCategory(defaultValues.category ?? "");
    setGame(defaultValues.game ?? "");
    setLocation(defaultValues.location ?? "");
  }, [defaultValues]);

  const availableGames = useMemo(
    () => getGamesByCategory(category as GameCategory | ""),
    [category],
  );

  function onCategoryChange(value: string) {
    const nextCategory = value === "Toutes" ? "" : value;
    setCategory(nextCategory);

    if (game && getGameCategory(game) !== nextCategory) {
      setGame("");
    }
  }

  function onGameChange(value: string) {
    const nextGame = value === "Tous les jeux" ? "" : value;
    setGame(nextGame);

    if (nextGame) {
      const gameCategory = getGameCategory(nextGame);
      if (gameCategory) setCategory(gameCategory);
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchParams = new URLSearchParams();
    if (title.trim()) searchParams.set("title", title.trim());
    if (category) searchParams.set("category", category);
    if (game) searchParams.set("game", game);
    if (location.trim()) searchParams.set("location", location.trim());

    router.push(`/tables?${searchParams.toString()}`);
  }

  function resetFilters() {
    setTitle("");
    setCategory("");
    setGame("");
    setLocation("");
    router.push("/tables");
  }

  return (
    <aside className="mb-4 h-fit w-full rounded-2xl border bg-background p-4 shadow-sm md:sticky md:top-4 md:mb-0 md:w-[280px]">
      <form onSubmit={onSubmit}>
        <div className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Titre</Label>
            <Input
              id="title"
              name="title"
              placeholder="Rechercher une table"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="category">Catégorie</Label>
            <Select
              value={category || "Toutes"}
              onValueChange={onCategoryChange}
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Toutes">Toutes</SelectItem>
                {gameCategories.map((gameCategory) => (
                  <SelectItem key={gameCategory} value={gameCategory}>
                    {gameCategory}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="game">Jeu</Label>
            <Select
              value={game || "Tous les jeux"}
              onValueChange={onGameChange}
            >
              <SelectTrigger id="game">
                <SelectValue placeholder="Tous les jeux" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous les jeux">Tous les jeux</SelectItem>
                {availableGames.map((availableGame) => (
                  <SelectItem key={availableGame.name} value={availableGame.name}>
                    {availableGame.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">Lieu</Label>
            <CityInput
              id="location"
              name="location"
              placeholder="Commencez à taper une ville..."
              value={location}
              onChange={setLocation}
            />
          </div>

          <Button type="submit" className="w-full">
            Filtrer les tables
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={resetFilters}
          >
            Réinitialiser
          </Button>
        </div>
      </form>
    </aside>
  );
}


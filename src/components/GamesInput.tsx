import { games } from "@/lib/games";
import { forwardRef, useEffect, useMemo, useState } from "react";
import { Input } from "./ui/input";
import { X } from "lucide-react";

interface GamesInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  onGamesSelected: (games: string[]) => void;
  knownGames?: string[];
  maxGames?: number;
}

export default forwardRef<HTMLInputElement, GamesInputProps>(function GamesInput(
  {
    onGamesSelected,
    knownGames = [],
    maxGames = 3,
    placeholder = "Rechercher ou saisir un jeu...",
    ...props
  },
  ref,
) {
  const [searchInput, setSearchInput] = useState("");
  const [hasFocus, setHasFocus] = useState(false);
  const [selectedGames, setSelectedGames] = useState<string[]>([]);

  // Depend on the content rather than the array reference: parents may pass a
  // new array on every render (e.g. `favoriteGames ?? []`), which would reset
  // the selection right after the user picks a game.
  const knownGamesKey = knownGames.join("\u0000");

  useEffect(() => {
    setSelectedGames(knownGames ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [knownGamesKey]);

  const trimmedSearch = searchInput.trim();

  const results = useMemo(() => {
    if (!trimmedSearch) return [];

    const searchWords = trimmedSearch.split(/\s+/);

    return games
      .map((game) => game.name)
      .filter(
        (name) =>
          name.toLowerCase().startsWith(searchWords[0].toLowerCase()) &&
          searchWords.every((word) => name.toLowerCase().includes(word.toLowerCase())),
      )
      .slice(0, 5);
  }, [trimmedSearch]);

  const isAlreadySelected = selectedGames.some(
    (game) => game.toLowerCase() === trimmedSearch.toLowerCase(),
  );
  const isKnownGame = games.some(
    (game) => game.name.toLowerCase() === trimmedSearch.toLowerCase(),
  );
  const canAddCustom =
    Boolean(trimmedSearch) &&
    !isAlreadySelected &&
    !isKnownGame &&
    selectedGames.length < maxGames;

  function addGame(game: string) {
    const name = game.trim();
    if (!name) return;

    if (
      selectedGames.some(
        (selected) => selected.toLowerCase() === name.toLowerCase(),
      ) ||
      selectedGames.length >= maxGames
    ) {
      setSearchInput("");
      return;
    }

    const updated = [...selectedGames, name];
    setSelectedGames(updated);
    onGamesSelected(updated);
    setSearchInput("");
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();

    if (canAddCustom) {
      addGame(trimmedSearch);
    } else if (results.length) {
      addGame(results[0]);
    }
  }

  function removeGame(game: string) {
    const updated = selectedGames.filter((selected) => selected !== game);
    setSelectedGames(updated);
    onGamesSelected(updated);
  }

  return (
    <div className="relative">
      <Input
        {...props}
        placeholder={placeholder}
        type="search"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setHasFocus(true)}
        onBlur={() => setHasFocus(false)}
        ref={ref}
      />
      {trimmedSearch && hasFocus && (
        <div className="absolute z-20 w-full divide-y rounded-b-lg border-x border-b bg-background shadow-xl">
          {!results.length && !canAddCustom && (
            <p className="p-3">Aucun jeu trouvé.</p>
          )}
          {results.map((game) => (
            <button
              key={game}
              type="button"
              className="block w-full p-2 text-start"
              onMouseDown={(event) => {
                event.preventDefault();
                addGame(game);
              }}
            >
              {game}
            </button>
          ))}
          {canAddCustom && (
            <button
              type="button"
              className="block w-full p-2 text-start font-medium"
              onMouseDown={(event) => {
                event.preventDefault();
                addGame(trimmedSearch);
              }}
            >
              Ajouter « {trimmedSearch} »
            </button>
          )}
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {selectedGames.map((game) => (
          <div
            key={game}
            className="flex items-center gap-1 rounded bg-muted p-1 text-muted-foreground"
          >
            <span>{game}</span>
            <button type="button" onClick={() => removeGame(game)}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      {selectedGames.length >= maxGames && (
        <p className="mt-1 text-xs text-muted-foreground">
          Maximum {maxGames} jeux.
        </p>
      )}
    </div>
  );
});

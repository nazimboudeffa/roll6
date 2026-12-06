"use client";

import { forwardRef, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { Input } from "./ui/input";

interface CityInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange"
  > {
  value: string;
  onChange: (value: string) => void;
}

const MAX_RESULTS = 8;

export default forwardRef<HTMLInputElement, CityInputProps>(function CityInput(
  {
    value,
    onChange,
    onFocus,
    onBlur,
    placeholder = "Rechercher une ville...",
    ...props
  },
  ref,
) {
  const [cityNames, setCityNames] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [hasFocus, setHasFocus] = useState(false);
  const hasRequestedCities = useRef(false);

  function loadCities() {
    if (hasRequestedCities.current) return;

    hasRequestedCities.current = true;
    import("@/lib/cities").then(({ cityNames }) => setCityNames(cityNames));
  }

  const results = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (search.length < 2) return [];

    const matches: { city: string; score: number }[] = [];

    for (const city of cityNames) {
      const normalized = city.toLowerCase();
      const score =
        normalized === search
          ? 0
          : normalized.startsWith(search)
            ? 1
            : normalized.includes(search)
              ? 2
              : -1;

      if (score !== -1) matches.push({ city, score });
    }

    return matches
      .sort(
        (a, b) =>
          a.score - b.score ||
          a.city.length - b.city.length ||
          a.city.localeCompare(b.city, "fr"),
      )
      .slice(0, MAX_RESULTS)
      .map(({ city }) => city);
  }, [cityNames, query]);

  function selectCity(city: string) {
    onChange(city);
    setQuery("");
    setHasFocus(false);
  }

  return (
    <div className="relative">
      <Input
        {...props}
        ref={ref}
        value={query}
        placeholder={placeholder}
        autoComplete="off"
        aria-autocomplete="list"
        onChange={(event) => {
          setQuery(event.target.value);
          setHasFocus(true);
          loadCities();
        }}
        onFocus={(event) => {
          setHasFocus(true);
          loadCities();
          onFocus?.(event);
        }}
        onClick={() => {
          setHasFocus(true);
          loadCities();
        }}
        onBlur={(event) => {
          setHasFocus(false);
          onBlur?.(event);
        }}
      />
      {hasFocus && query.trim().length >= 2 && (
        <div className="absolute z-20 w-full divide-y rounded-b-lg border-x border-b bg-background shadow-xl">
          {!results.length && <p className="p-3">Aucune ville trouvée.</p>}
          {results.map((city) => (
            <button
              key={city}
              type="button"
              className="block w-full p-2 text-start"
              onMouseDown={(event) => {
                event.preventDefault();
                selectCity(city);
              }}
            >
              {city}
            </button>
          ))}
        </div>
      )}
      {value && (
        <div className="mt-2 flex flex-wrap gap-2">
          <div className="flex items-center gap-1 rounded bg-gray-200 p-1">
            <span>{value}</span>
            <button
              type="button"
              aria-label={`Retirer ${value}`}
              onClick={() => onChange("")}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

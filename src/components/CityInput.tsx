"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { Input } from "./ui/input";

interface CityInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "value" | "onChange"
  > {
  value: string;
  onChange: (value: string) => void;
}

const CityInput = forwardRef<HTMLInputElement, CityInputProps>(
  function CityInput(
    { value, onChange, onFocus, onBlur, placeholder = "Rechercher une ville...", ...props },
    ref,
  ) {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const blurTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
      return () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
        abortRef.current?.abort();
      };
    }, []);

    function clearBlurTimeout() {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
        blurTimeoutRef.current = null;
      }
    }

    function searchCities(query: string) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      abortRef.current?.abort();
      setActiveIndex(-1);

      const trimmed = query.trim();
      if (trimmed.length < 2) {
        setSuggestions([]);
        setIsSearching(false);
        return;
      }

      setIsSearching(true);

      debounceRef.current = setTimeout(() => {
        const controller = new AbortController();
        abortRef.current = controller;

        const loadCities = async () => {
          try {
            const response = await fetch(
              `/api/cities?q=${encodeURIComponent(trimmed)}`,
              { signal: controller.signal },
            );

            if (!response.ok) {
              throw new Error("Unable to load cities");
            }

            const data: { cities?: string[] } = await response.json();
            if (!controller.signal.aborted) {
              setSuggestions(data.cities ?? []);
            }
          } catch {
            if (!controller.signal.aborted) {
              setSuggestions([]);
            }
          } finally {
            if (!controller.signal.aborted) {
              setIsSearching(false);
            }
          }
        };

        void loadCities();
      }, 200);
    }

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
      const next = event.target.value;
      onChange(next);
      setIsOpen(true);
      searchCities(next);
    }

    function selectCity(city: string) {
      onChange(city);
      setSuggestions([]);
      setActiveIndex(-1);
      setIsOpen(false);
    }

    const trimmedValue = value.trim();
    const showDropdown =
      isOpen &&
      trimmedValue.length >= 2 &&
      (suggestions.length > 0 || !isSearching);

    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-autocomplete="list"
          onChange={handleChange}
          onFocus={(event) => {
            clearBlurTimeout();
            setIsOpen(true);
            if (value.trim().length >= 2) {
              searchCities(value);
            }
            onFocus?.(event);
          }}
          onBlur={(event) => {
            clearBlurTimeout();
            blurTimeoutRef.current = setTimeout(() => setIsOpen(false), 150);
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
              return;
            }

            if (!showDropdown) return;

            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) =>
                suggestions.length === 0 ? -1 : (index + 1) % suggestions.length,
              );
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) =>
                suggestions.length === 0
                  ? -1
                  : (index - 1 + suggestions.length) % suggestions.length,
              );
            } else if (
              event.key === "Enter" &&
              activeIndex >= 0 &&
              activeIndex < suggestions.length
            ) {
              event.preventDefault();
              selectCity(suggestions[activeIndex]);
            }
          }}
        />

        {showDropdown && (
          <div
            role="listbox"
            className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md"
          >
            {suggestions.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                Aucune ville trouvée.
              </p>
            ) : (
              suggestions.map((city, index) => (
                <button
                  key={`${city}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  className={
                    index === activeIndex
                      ? "block w-full rounded-sm bg-accent px-3 py-2 text-start text-sm text-accent-foreground"
                      : "block w-full rounded-sm px-3 py-2 text-start text-sm hover:bg-accent hover:text-accent-foreground"
                  }
                  onMouseDown={(event) => {
                    event.preventDefault();
                    selectCity(city);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  {city}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    );
  },
);

export default CityInput;

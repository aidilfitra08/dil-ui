import { forwardRef, useId, useMemo, useState } from "react";

import type { ComboboxProps } from "./Combobox.types";
import { cn } from "../../../lib/utils";
import { Popover, PopoverAnchor, PopoverContent } from "../../overlay/Popover";
import { ComboboxItem } from "./ComboboxItem";

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      className,
      options = [],
      value,
      defaultValue,
      onChange,
      onKeyDown,
      onFocus,
      onClick,
      ...props
    },
    ref,
  ) => {
    const listboxId = useId();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState(String(value ?? defaultValue ?? ""));
    const [highlightedIndex, setHighlightedIndex] = useState(-1);

    const activeQuery = value !== undefined ? String(value) : query;
    const filteredOptions = useMemo(
      () =>
        options.filter((option) =>
          option.toLowerCase().includes(activeQuery.toLowerCase()),
        ),
      [options, activeQuery],
    );

    const selectOption = (option: string) => {
      if (value === undefined) {
        setQuery(option);
      }
      onChange?.({
        target: { value: option },
        currentTarget: { value: option },
      } as React.ChangeEvent<HTMLInputElement>);
      setHighlightedIndex(-1);
      setOpen(false);
    };

    const classes = cn(
      "h-10",
      "w-full",
      "rounded-[var(--dil-radius-md)]",
      "border",
      "border-[var(--dil-color-border)]",
      "bg-[var(--dil-color-surface)]",
      "px-3",
      "text-(length:--dil-font-md)",
      "text-[var(--dil-color-text)]",
      "placeholder:text-[color:var(--dil-color-muted-text,var(--dil-color-muted))]",
      "focus:border-[var(--dil-color-primary)]",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dil-color-text)]",
      className,
    );

    const activeOptionId =
      open && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length
        ? `${listboxId}-opt-${highlightedIndex}`
        : undefined;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <input
            ref={ref}
            role="combobox"
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-expanded={open}
            aria-activedescendant={activeOptionId}
            autoComplete="off"
            className={classes}
            value={activeQuery}
            onFocus={(event) => {
              setOpen(true);
              onFocus?.(event);
            }}
            onClick={(event) => {
              setOpen(true);
              onClick?.(event);
            }}
            onChange={(event) => {
              if (value === undefined) {
                setQuery(event.target.value);
              }
              setHighlightedIndex(-1);
              onChange?.(event);
              setOpen(true);
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;

              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
                setHighlightedIndex((prev) =>
                  filteredOptions.length === 0
                    ? -1
                    : prev < filteredOptions.length - 1
                      ? prev + 1
                      : 0,
                );
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
                setHighlightedIndex((prev) =>
                  filteredOptions.length === 0
                    ? -1
                    : prev > 0
                      ? prev - 1
                      : filteredOptions.length - 1,
                );
              } else if (
                event.key === "Enter" &&
                open &&
                highlightedIndex >= 0 &&
                highlightedIndex < filteredOptions.length
              ) {
                event.preventDefault();
                selectOption(filteredOptions[highlightedIndex]);
              } else if (event.key === "Escape" && open) {
                event.preventDefault();
                setOpen(false);
                setHighlightedIndex(-1);
              }
            }}
            {...props}
          />
        </PopoverAnchor>
        <PopoverContent className="p-1" side="bottom" align="start">
          <ul
            id={listboxId}
            role="listbox"
            className="max-h-56 overflow-auto [&>li:first-child>button]:rounded-t-[calc(var(--dil-radius-md)-4px)] [&>li:last-child>button]:rounded-b-[calc(var(--dil-radius-md)-4px)]"
          >
            {filteredOptions.length ? (
              filteredOptions.map((option, index) => {
                const isHighlighted = index === highlightedIndex;
                return (
                  <li
                    key={option}
                    id={`${listboxId}-opt-${index}`}
                    role="option"
                    aria-selected={option === activeQuery}
                  >
                    <ComboboxItem
                      className={cn(
                        "hover:translate-y-0 active:translate-y-0",
                        isHighlighted &&
                          "bg-[var(--dil-color-secondary)] text-[var(--dil-color-secondary-foreground)]",
                      )}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      onClick={() => selectOption(option)}
                    >
                      {option}
                    </ComboboxItem>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-2 text-sm text-[color:var(--dil-color-muted-text,var(--dil-color-muted))]">
                No results
              </li>
            )}
          </ul>
        </PopoverContent>
      </Popover>
    );
  },
);

Combobox.displayName = "Combobox";

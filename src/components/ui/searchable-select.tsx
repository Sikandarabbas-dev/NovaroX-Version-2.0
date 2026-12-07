"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { searchKey } from "@/lib/countries";

type Props = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  /** Extra search terms per option, e.g. { "United States": ["usa"] }. */
  aliases?: Record<string, string[]>;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  required?: boolean;
  onBlur?: () => void;
  noResultsText?: string;
};

const MAX_HEIGHT = "max-h-64";

/**
 * Accessible searchable dropdown (ARIA 1.2 combobox + listbox). Type to filter, arrow keys to
 * move, Enter to choose, Escape to close. Only a value chosen from the list is ever committed,
 * and nothing is pre-selected.
 */
export function SearchableSelect({
  id,
  value,
  onChange,
  options,
  aliases = {},
  placeholder = "Search…",
  invalid = false,
  describedBy,
  required,
  onBlur,
  noResultsText = "No matches. Try another spelling.",
}: Props) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const q = searchKey(query);
    if (!q) return options;
    const starts: string[] = [];
    const contains: string[] = [];
    for (const option of options) {
      const keys = [option, ...(aliases[option] ?? [])].map(searchKey);
      if (keys.some((k) => k.startsWith(q))) starts.push(option);
      else if (keys.some((k) => k.includes(q))) contains.push(option);
    }
    return [...starts, ...contains];
  }, [query, options, aliases]);

  const optionId = (index: number) => `${listId}-opt-${index}`;

  const scrollActiveIntoView = (index: number) => {
    const el = listRef.current?.querySelector<HTMLElement>(`#${CSS.escape(optionId(index))}`);
    el?.scrollIntoView({ block: "nearest" });
  };

  const openList = () => {
    if (open) return;
    setOpen(true);
    const selectedIndex = value ? filtered.indexOf(value) : -1;
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const choose = (option: string) => {
    onChange(option);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        if (!open) return openList();
        const next = Math.min(active + 1, filtered.length - 1);
        setActive(next);
        scrollActiveIntoView(next);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        if (!open) return openList();
        const prev = Math.max(active - 1, 0);
        setActive(prev);
        scrollActiveIntoView(prev);
        break;
      }
      case "Home":
      case "End": {
        if (!open) return;
        event.preventDefault();
        const to = event.key === "Home" ? 0 : filtered.length - 1;
        setActive(to);
        scrollActiveIntoView(to);
        break;
      }
      case "Enter": {
        if (open && filtered[active]) {
          event.preventDefault();
          choose(filtered[active]);
        }
        break;
      }
      case "Escape": {
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          setQuery("");
        }
        break;
      }
      case "Tab":
        setOpen(false);
        setQuery("");
        break;
    }
  };

  // While typing, the input shows the query; otherwise it shows the committed value.
  const display = open || query ? query : value;

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setOpen(false);
          setQuery("");
          onBlur?.();
        }
      }}
    >
      <Search
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-steel/50"
      />
      <input
        ref={inputRef}
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && filtered[active] ? optionId(active) : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder={value || placeholder}
        value={display}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setOpen(true);
          listRef.current?.scrollTo({ top: 0 });
        }}
        onClick={openList}
        onKeyDown={onKeyDown}
        className={`h-12 w-full rounded-xl border bg-white pl-10 pr-16 text-[14.5px] text-navy transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-4 ${
          value && !open ? "placeholder:text-navy" : "placeholder:text-steel/45"
        } ${
          invalid
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
            : "border-navy/15 hover:border-navy/30 focus:border-flame focus:ring-flame/15"
        }`}
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
        {value ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Clear selection"
            onClick={() => {
              onChange("");
              setQuery("");
              inputRef.current?.focus();
            }}
            className="grid h-8 w-8 place-items-center rounded-full text-steel/55 transition-colors hover:bg-mist hover:text-navy"
          >
            <X size={14} />
          </button>
        ) : null}
        <button
          type="button"
          tabIndex={-1}
          aria-label={open ? "Close list" : "Open list"}
          onClick={() => {
            if (open) {
              setOpen(false);
              setQuery("");
            } else {
              openList();
            }
            inputRef.current?.focus();
          }}
          className="grid h-8 w-8 place-items-center rounded-full text-steel/60 transition-colors hover:bg-mist hover:text-navy"
        >
          <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-navy/10 bg-white shadow-[0_24px_60px_-28px_rgba(16,27,53,0.5)]">
          <ul ref={listRef} id={listId} role="listbox" aria-label="Options" className={`${MAX_HEIGHT} overflow-y-auto overscroll-contain py-1.5`}>
            {filtered.map((option, index) => {
              const selected = option === value;
              const isActive = index === active;
              return (
                <li
                  key={option}
                  id={optionId(index)}
                  role="option"
                  aria-selected={selected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActive(index)}
                  onClick={() => choose(option)}
                  className={`mx-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[14px] ${
                    isActive ? "bg-ice text-navy" : "text-steel"
                  } ${selected ? "font-semibold text-navy" : ""}`}
                >
                  {option}
                  {selected ? <Check size={14} className="shrink-0 text-flame" aria-hidden="true" /> : null}
                </li>
              );
            })}
          </ul>
          {filtered.length === 0 ? (
            <p className="px-4 py-3 text-[13px] text-steel" role="status">
              {noResultsText}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

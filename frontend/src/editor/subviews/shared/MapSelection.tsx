import { useMemo } from "react";

export interface MapSelectionEntry {
  readonly index: number;
  readonly label: string;
}

interface MapSelectionProps {
  readonly label: string;
  readonly selected: number | undefined;
  readonly onSelect: (index: number | undefined) => void;
  readonly entries: readonly MapSelectionEntry[];
  /** Keep storage order, for sequences such as path points where order matters. */
  readonly preserveOrder?: boolean;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export function sortMapSelectionEntries(entries: readonly MapSelectionEntry[]): MapSelectionEntry[] {
  return [...entries].sort((a, b) => collator.compare(a.label, b.label) || a.index - b.index);
}

export function MapSelection({ label, selected, onSelect, entries, preserveOrder = false }: MapSelectionProps) {
  const options = useMemo(
    () => (preserveOrder ? entries : sortMapSelectionEntries(entries)),
    [entries, preserveOrder],
  );
  return (
    <label className="flex max-w-sm items-center gap-2 px-1 text-sm">
      <span className="shrink-0">{label}</span>
      <select
        className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1 focus-visible:ring-2 focus-visible:ring-ring"
        value={selected ?? ""}
        onChange={(event) => onSelect(event.target.value === "" ? undefined : Number(event.target.value))}
      >
        <option value="">None selected</option>
        {options.map((entry) => (
          <option key={entry.index} value={entry.index}>{entry.label}</option>
        ))}
      </select>
    </label>
  );
}

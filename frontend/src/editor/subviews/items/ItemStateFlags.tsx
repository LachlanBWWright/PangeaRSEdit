import { Checkbox } from "@/components/ui/checkbox";
import { Game } from "@/data/globals/globals";

interface ItemStateFlag {
  readonly mask: number;
  readonly label: string;
}

function getFlagLabel(description: string, name: string): string | null {
  const marker = `${name}:`;
  const start = description.indexOf(marker);
  if (start < 0) return null;
  const valueStart = start + marker.length;
  const valueEnd = description.indexOf("|", valueStart);
  return description.slice(valueStart, valueEnd < 0 ? undefined : valueEnd).trim();
}

const userFlagMasks: Record<Game, readonly number[]> = {
  [Game.OTTO_MATIC]: [2, 4],
  [Game.BUGDOM]: [2, 2],
  [Game.BUGDOM_2]: [2, 4, 8],
  [Game.NANOSAUR]: [],
  [Game.NANOSAUR_2]: [2, 4, 8],
  [Game.CRO_MAG]: [2, 2],
  [Game.BILLY_FRONTIER]: [2, 4, 8],
  [Game.MIGHTY_MIKE]: [],
};

export function getEditableItemStateFlags(game: Game, description: string): ItemStateFlag[] {
  const labelsByMask = new Map<number, string>();
  userFlagMasks[game].forEach((mask, index) => {
    const label = getFlagLabel(description, `ITEM_FLAGS_USER${index + 1}`);
    if (!label) return;
    const previous = labelsByMask.get(mask);
    labelsByMask.set(mask, previous ? `${previous} / ${label}` : label);
  });
  return Array.from(labelsByMask, ([mask, label]) => ({ mask, label }));
}

export function ItemStateFlags({
  description,
  game,
  value,
  onChange,
}: {
  readonly description: string;
  readonly game: Game;
  readonly value: number;
  readonly onChange: (value: number) => void;
}) {
  const flags = getEditableItemStateFlags(game, description);
  if (flags.length === 0) return null;

  return (
    <fieldset className="rounded border border-gray-700 p-2">
      <legend className="px-1 text-sm text-gray-300">Saved state</legend>
      <div className="flex flex-col gap-1">
        {flags.map((flag) => (
          <label key={flag.mask} className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={(value & flag.mask) !== 0}
              onCheckedChange={(checked) =>
                onChange(
                  checked === true ? value | flag.mask : value & ~flag.mask,
                )
              }
            />
            <span>{flag.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

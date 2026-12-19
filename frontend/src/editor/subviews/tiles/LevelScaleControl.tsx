import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LevelScaleMode } from "@/editor/utils/levelScaleState";
import { LabelledNumberInput, LabelledSelect, type SelectOption } from "./brush/LabelledControls";

const placementOptions: readonly SelectOption<LevelScaleMode>[] = [
  { value: "scale-level", label: "Scale whole level" },
  { value: "preserve-world-positions", label: "Preserve object world positions" },
];

interface LevelScaleControlProps {
  readonly tileSize: number;
  readonly supportsPlacementBehavior: boolean;
  readonly onApply: (nextTileSize: number, mode: LevelScaleMode) => void;
}

export function LevelScaleControl({
  tileSize,
  supportsPlacementBehavior,
  onApply,
}: LevelScaleControlProps) {
  const [value, setValue] = useState(String(tileSize));
  const [mode, setMode] = useState<LevelScaleMode>("scale-level");
  const parsed = Number.parseFloat(value);
  const valid = Number.isFinite(parsed) && parsed > 0;

  return (
    <div className="col-span-2 grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 sm:col-span-4">
      <LabelledNumberInput
        label="Level scale"
        aria-label="Tile world size"
        min={0.001}
        step="any"
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
      />
      {supportsPlacementBehavior && (
        <LabelledSelect label="Placement behavior" value={mode} options={placementOptions} onChange={setMode} />
      )}
      <p className="col-span-2 text-xs text-gray-400">
        {supportsPlacementBehavior
          ? "Changes the game's world size per terrain tile. Preservation mode inversely adjusts horizontal placement coordinates."
          : "Changes the game's heightmap scale per terrain tile."}
      </p>
      <Button
        className="col-span-2"
        size="sm"
        disabled={!valid || parsed === tileSize}
        onClick={() => {
          if (valid) onApply(parsed, mode);
        }}
      >
        Apply Level Scale
      </Button>
    </div>
  );
}

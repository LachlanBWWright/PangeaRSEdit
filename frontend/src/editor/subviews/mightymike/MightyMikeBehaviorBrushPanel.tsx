import { useAtom, useSetAtom } from "jotai";
import {
  MightyMikeCanvasEditMode,
  MightyMikeCollisionBrushModeValue,
  MightyMikeOverlayMode,
  type MightyMikeCanvasEditModeValue,
  type MightyMikeCollisionBrushValue,
  type MightyMikeOverlayModeValue,
} from "@/data/game/gameAtoms";
import { LabelledSelect, type SelectOption } from "../tiles/brush/LabelledControls";
import { MightyMikeAltMapEditorPanel } from "./MightyMikeAltMapEditor";

type BehaviorBrush = Extract<MightyMikeCanvasEditModeValue, "select" | "collision" | "altMap">;

const behaviorBrushOptions: readonly SelectOption<BehaviorBrush>[] = [
  { value: "select", label: "Select Tile" },
  { value: "collision", label: "Rendering Mask" },
  { value: "altMap", label: "Alt Map Directions" },
];

const collisionPaintOptions: readonly SelectOption<MightyMikeCollisionBrushValue>[] = [
  { value: "enabled", label: "Set Enabled" },
  { value: "disabled", label: "Set Disabled" },
];

const overlayForBrush: Readonly<Record<BehaviorBrush, MightyMikeOverlayModeValue>> = {
  select: "none",
  collision: "collision",
  altMap: "altMap",
};

function toBehaviorBrush(mode: MightyMikeCanvasEditModeValue): BehaviorBrush {
  return mode === "collision" || mode === "altMap" ? mode : "select";
}

function CollisionBrushControls() {
  const [collisionBrushValue, setCollisionBrushValue] = useAtom(MightyMikeCollisionBrushModeValue);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-bold">Rendering Mask</p>
      <LabelledSelect label="Paint" value={collisionBrushValue} options={collisionPaintOptions} onChange={setCollisionBrushValue} />
    </div>
  );
}

export function MightyMikeBehaviorBrushPanel() {
  const [canvasEditMode, setCanvasEditMode] = useAtom(MightyMikeCanvasEditMode);
  const setOverlayMode = useSetAtom(MightyMikeOverlayMode);
  const brush = toBehaviorBrush(canvasEditMode);

  return (
    <div className="h-full min-h-0 overflow-auto p-3">
      <div className="grid min-h-0 gap-4 md:grid-cols-2">
        <div className="flex min-h-0 flex-col gap-3">
          <p className="text-xs text-gray-400">Choose what painting on the map changes.</p>
          <LabelledSelect
            label="Brush"
            value={brush}
            options={behaviorBrushOptions}
            onChange={(next) => {
              setCanvasEditMode(next);
              setOverlayMode(overlayForBrush[next]);
            }}
          />
        </div>
        <div className="min-h-0">
          {brush === "select" && <p className="text-xs text-gray-400">Select a brush to see its painting controls.</p>}
          {brush === "collision" && <CollisionBrushControls />}
          {brush === "altMap" && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-bold">Alt Map Directions</p>
              <MightyMikeAltMapEditorPanel />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

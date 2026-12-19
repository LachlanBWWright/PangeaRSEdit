import type { ReactNode } from "react";
import { useAtom, useSetAtom } from "jotai";
import type { Updater } from "use-immer";
import type { HeaderData } from "@/python/structSpecs/LevelTypes";
import { Button } from "@/components/ui/button";
import {
  CurrentTopologyBrushMode,
  CurrentTopologyValueMode,
  ShowAccessibilityOverlay,
  TopologyBrushRadius,
  TopologyValue,
} from "@/data/tiles/tileAtoms";
import { CanvasView, CanvasViewMode, Export3DScene, Show3DItemModels } from "@/data/canvasView/canvasViewAtoms";
import { createHeaderHeightChangeHandler, getHeaderHeightBounds } from "@/editor/gameViews/tilesMenuState";
import { getAccessibilityOverlayLabel } from "@/editor/utils/terrainAccessibility";
import { TopologyOpacityControl } from "../TopologyOpacityControl";
import { LabelledNumberInput, LabelledSelect, LabelledSwitch, parseBrushInteger } from "./LabelledControls";
import { adjustmentModeOptions, brushShapeOptions } from "./topologyBrushOptions";

export const brushGridClassName =
  "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)]";

interface TopologyBrushPanelProps {
  readonly headerData: HeaderData;
  readonly setHeaderData: Updater<HeaderData>;
  readonly valueLabel?: string;
  /** Rendered after the height value, for games with extra terrain layers. */
  readonly layerControls?: ReactNode;
  /** Rendered after the height bounds, before the opacity slider. */
  readonly boundsControls?: ReactNode;
  readonly modeControls?: ReactNode;
  readonly showAccessibilityToggle?: boolean;
  readonly threeDControls?: ReactNode;
}

function AccessibilityOverlayToggle() {
  const [show, setShow] = useAtom(ShowAccessibilityOverlay);
  return <LabelledSwitch label={getAccessibilityOverlayLabel()} checked={show} onCheckedChange={setShow} />;
}

function ThreeDModelsToggle({ children }: { readonly children?: ReactNode }) {
  const [canvasViewMode] = useAtom(CanvasViewMode);
  const [show3DItemModels, setShow3DItemModels] = useAtom(Show3DItemModels);
  if (canvasViewMode !== CanvasView.THREE_D) return null;
  return (
    <div className="col-span-2 flex flex-wrap items-center gap-4 sm:col-span-4">
      {children}
      <LabelledSwitch label="Show 3D Models" checked={show3DItemModels} onCheckedChange={setShow3DItemModels} />
    </div>
  );
}

/** Shared heightmap brush controls used by every game's Tiles → Topology tab. */
export function TopologyBrushPanel({
  headerData,
  setHeaderData,
  valueLabel = "Height Value",
  layerControls,
  boundsControls,
  modeControls,
  showAccessibilityToggle = false,
  threeDControls,
}: TopologyBrushPanelProps) {
  const [brushMode, setBrushMode] = useAtom(CurrentTopologyBrushMode);
  const [valueMode, setValueMode] = useAtom(CurrentTopologyValueMode);
  const [brushRadius, setBrushRadius] = useAtom(TopologyBrushRadius);
  const [value, setValue] = useAtom(TopologyValue);
  const setExport3DScene = useSetAtom(Export3DScene);
  const { minY, maxY } = getHeaderHeightBounds(headerData);

  return (
    <div className={brushGridClassName}>
      <LabelledSelect label="Brush Mode" value={brushMode} options={brushShapeOptions} onChange={setBrushMode} />
      <LabelledSelect label="Adjustment Mode" value={valueMode} options={adjustmentModeOptions} onChange={setValueMode} />
      <LabelledNumberInput
        label="Brush Radius"
        min={0}
        defaultValue={brushRadius}
        onChange={(event) => setBrushRadius(parseBrushInteger(event.target.value))}
      />
      <LabelledNumberInput
        label={valueLabel}
        defaultValue={value}
        onChange={(event) => setValue(parseBrushInteger(event.target.value))}
      />
      {layerControls}
      <LabelledNumberInput label="Min Height" value={minY} onChange={createHeaderHeightChangeHandler(setHeaderData, "minY")} />
      <LabelledNumberInput label="Max Height" value={maxY} onChange={createHeaderHeightChangeHandler(setHeaderData, "maxY")} />
      {boundsControls}
      <TopologyOpacityControl />
      {modeControls}
      <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 sm:col-span-4">
        {showAccessibilityToggle && <AccessibilityOverlayToggle />}
        <Button onClick={() => setExport3DScene((count) => count + 1)}>Download 3D (GLB)</Button>
      </div>
      <ThreeDModelsToggle>{threeDControls}</ThreeDModelsToggle>
    </div>
  );
}

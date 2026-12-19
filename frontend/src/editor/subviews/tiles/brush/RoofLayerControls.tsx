import { useEffect } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  CurrentTopologyDualEditMode,
  CurrentTopologyHeightmapDisplayMode,
  CurrentTopologyLayerEditMode,
  ShowRoofInTopology,
  TopologyHeightmapDisplayMode,
  TopologyLayerEditMode,
} from "@/data/tiles/tileAtoms";
import { LabelledSelect, LabelledSwitch } from "./LabelledControls";
import { dualEditOptions, heightmapDisplayOptions, layerEditOptions } from "./topologyBrushOptions";

/**
 * Keeps roof visibility consistent with the layer being edited; the roof atom is also toggled from the
 * 3D view, so this cannot be a purely derived value.
 */
export function useRoofLayerSync(hasRoofLayer: boolean): void {
  const [layerEditMode, setLayerEditMode] = useAtom(CurrentTopologyLayerEditMode);
  const heightmapDisplayMode = useAtomValue(CurrentTopologyHeightmapDisplayMode);
  const setShowRoof = useSetAtom(ShowRoofInTopology);

  useEffect(() => {
    if (hasRoofLayer) return;
    setShowRoof(false);
    setLayerEditMode(TopologyLayerEditMode.FLOOR);
  }, [hasRoofLayer, setLayerEditMode, setShowRoof]);

  useEffect(() => {
    const editingRoofInAuto =
      heightmapDisplayMode === TopologyHeightmapDisplayMode.AUTO && layerEditMode === TopologyLayerEditMode.ROOF;
    if (hasRoofLayer && editingRoofInAuto) setShowRoof(true);
  }, [hasRoofLayer, heightmapDisplayMode, layerEditMode, setShowRoof]);
}

export function RoofLayerSelects() {
  const [layerEditMode, setLayerEditMode] = useAtom(CurrentTopologyLayerEditMode);
  const [heightmapDisplayMode, setHeightmapDisplayMode] = useAtom(CurrentTopologyHeightmapDisplayMode);
  const setShowRoof = useSetAtom(ShowRoofInTopology);
  return (
    <>
      <LabelledSelect
        label="Edit Target"
        value={layerEditMode}
        options={layerEditOptions}
        onChange={(next) => {
          setLayerEditMode(next);
          if (next === TopologyLayerEditMode.ROOF) setShowRoof(true);
        }}
      />
      <LabelledSelect
        label="Heightmap Display"
        value={heightmapDisplayMode}
        options={heightmapDisplayOptions}
        onChange={setHeightmapDisplayMode}
      />
    </>
  );
}

export function DualEditModeControl() {
  const layerEditMode = useAtomValue(CurrentTopologyLayerEditMode);
  const [dualEditMode, setDualEditMode] = useAtom(CurrentTopologyDualEditMode);
  if (layerEditMode !== TopologyLayerEditMode.BOTH) return null;
  return (
    <>
      <LabelledSelect label="Both-Mode Brush" value={dualEditMode} options={dualEditOptions} onChange={setDualEditMode} />
      <p className="col-span-2 text-sm text-gray-400">
        Both mode keeps floor and ceiling paired. Switch the brush between midpoint and clearance editing without
        leaving the mode.
      </p>
    </>
  );
}

export function ShowCeilingToggle({ hasRoofLayer }: { readonly hasRoofLayer: boolean }) {
  const [showRoof, setShowRoof] = useAtom(ShowRoofInTopology);
  return (
    <LabelledSwitch
      label="Show Ceiling Layer"
      checked={hasRoofLayer && showRoof}
      disabled={!hasRoofLayer}
      onCheckedChange={setShowRoof}
    />
  );
}

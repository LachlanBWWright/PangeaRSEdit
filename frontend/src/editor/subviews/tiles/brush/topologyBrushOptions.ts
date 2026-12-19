import {
  TopologyBrushMode,
  TopologyDualEditMode,
  TopologyHeightmapDisplayMode,
  TopologyLayerEditMode,
  TopologyValueMode,
} from "@/data/tiles/tileAtoms";
import type { SelectOption } from "./LabelledControls";

export const brushShapeOptions: readonly SelectOption<TopologyBrushMode>[] = [
  { value: TopologyBrushMode.CIRCLE_BRUSH, label: "Circle Brush" },
  { value: TopologyBrushMode.SQUARE_BRUSH, label: "Square Brush" },
];

export const adjustmentModeOptions: readonly SelectOption<TopologyValueMode>[] = [
  { value: TopologyValueMode.SET_VALUE, label: "Set To Value" },
  { value: TopologyValueMode.DELTA_VALUE, label: "Adjust By Value" },
  { value: TopologyValueMode.DELTA_WITH_DROPOFF, label: "Adjust By Value (With Dropoff)" },
];

export const flagBrushOptions: readonly SelectOption<"add" | "remove">[] = [
  { value: "add", label: "Add Flag" },
  { value: "remove", label: "Remove Flag" },
];

export const layerEditOptions: readonly SelectOption<TopologyLayerEditMode>[] = [
  { value: TopologyLayerEditMode.FLOOR, label: "Floor Only" },
  { value: TopologyLayerEditMode.ROOF, label: "Ceiling Only" },
  { value: TopologyLayerEditMode.BOTH, label: "Both (Midpoint ± Difference)" },
];

export const heightmapDisplayOptions: readonly SelectOption<TopologyHeightmapDisplayMode>[] = [
  { value: TopologyHeightmapDisplayMode.AUTO, label: "Auto" },
  { value: TopologyHeightmapDisplayMode.FLOOR, label: "Floor" },
  { value: TopologyHeightmapDisplayMode.ROOF, label: "Ceiling" },
];

export const dualEditOptions: readonly SelectOption<TopologyDualEditMode>[] = [
  { value: TopologyDualEditMode.MIDPOINT, label: "Edit Midpoint" },
  { value: TopologyDualEditMode.DIFFERENCE, label: "Edit Difference" },
];

export function getTopologyValueLabel(layerEditMode: TopologyLayerEditMode, dualEditMode: TopologyDualEditMode): string {
  if (layerEditMode !== TopologyLayerEditMode.BOTH) return "Height Value";
  return dualEditMode === TopologyDualEditMode.DIFFERENCE ? "Difference Value" : "Midpoint Value";
}

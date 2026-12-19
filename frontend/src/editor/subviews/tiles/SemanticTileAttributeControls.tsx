import { useId } from "react";
import { useAtom, useSetAtom } from "jotai";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  SelectedSemanticTileAttribute,
  TileBrushType,
  TileEditingEnabled,
  TileAttributeOverlayOpacity,
  TileViewMode,
  TileViews,
} from "@/data/tiles/tileAtoms";
import type { SemanticTileAttribute } from "@/data/terrain/semanticTileAttributes";
import { LabelledSelect, LabelledSwitch, type SelectOption } from "./brush/LabelledControls";

interface SemanticTileAttributeControlsProps {
  readonly attributes: readonly SemanticTileAttribute[];
}

const attributeBrushOptions: readonly SelectOption<"add" | "remove">[] = [
  { value: "add", label: "Apply property" },
  { value: "remove", label: "Remove property" },
];

export function SemanticTileAttributeControls({ attributes }: SemanticTileAttributeControlsProps) {
  const propertyId = useId();
  const [selected, setSelected] = useAtom(SelectedSemanticTileAttribute);
  const [editing, setEditing] = useAtom(TileEditingEnabled);
  const [brushType, setBrushType] = useAtom(TileBrushType);
  const setTileView = useSetAtom(TileViewMode);
  const [overlayOpacity, setOverlayOpacity] = useAtom(TileAttributeOverlayOpacity);

  if (attributes.length === 0) return null;

  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-2 rounded border border-gray-700 p-2">
      <Label htmlFor={propertyId}>Surface property</Label>
      <Select
        value={selected ?? ""}
        onValueChange={(value) => {
          setSelected(value);
          setTileView(TileViews.Attributes);
        }}
      >
        <SelectTrigger id={propertyId}>
          <SelectValue placeholder="Choose a property" />
        </SelectTrigger>
        <SelectContent>
          {attributes.map((attribute) => (
            <SelectItem key={attribute.id} value={attribute.id}>{attribute.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <LabelledSwitch label="Paint attributes" checked={editing} onCheckedChange={setEditing} className="col-span-2" />
      <LabelledSelect label="Brush action" value={brushType} options={attributeBrushOptions} onChange={setBrushType} />
      <span className="text-sm font-medium">Overlay opacity</span>
      <div className="flex items-center gap-3">
        <Slider
          aria-label="Overlay opacity"
          min={0.1}
          max={1}
          step={0.05}
          value={[overlayOpacity]}
          onValueChange={(values) => setOverlayOpacity(values[0] ?? 0.5)}
        />
        <span className="w-10 text-right text-sm tabular-nums">{Math.round(overlayOpacity * 100)}%</span>
      </div>
    </div>
  );
}

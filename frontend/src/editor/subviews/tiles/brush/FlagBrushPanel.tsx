import { useAtom } from "jotai";
import { TileBrushType, TileEditingEnabled, TopologyBrushRadius } from "@/data/tiles/tileAtoms";
import { LabelledNumberInput, LabelledSelect, LabelledSwitch, parseBrushInteger } from "./LabelledControls";
import { brushGridClassName } from "./TopologyBrushPanel";
import { flagBrushOptions } from "./topologyBrushOptions";

/** Paint/erase brush for boolean per-tile flags such as empty tiles or electric floors. */
export function FlagBrushPanel({ description }: { readonly description: string }) {
  const [tileEditingEnabled, setTileEditingEnabled] = useAtom(TileEditingEnabled);
  const [brushRadius, setBrushRadius] = useAtom(TopologyBrushRadius);
  const [brushType, setBrushType] = useAtom(TileBrushType);

  return (
    <div className={brushGridClassName}>
      <LabelledSwitch
        label="Enable Tile Editing"
        checked={tileEditingEnabled}
        onCheckedChange={setTileEditingEnabled}
        className="col-span-2 justify-center sm:col-span-4"
      />
      {tileEditingEnabled && (
        <>
          <LabelledNumberInput
            label="Brush Radius"
            min={0}
            defaultValue={brushRadius}
            onChange={(event) => setBrushRadius(parseBrushInteger(event.target.value))}
          />
          <LabelledSelect label="Brush Type" value={brushType} options={flagBrushOptions} onChange={setBrushType} />
        </>
      )}
      <p className="col-span-2 mt-2 sm:col-span-4">{description}</p>
    </div>
  );
}

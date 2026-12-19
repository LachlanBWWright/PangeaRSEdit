import { useAtom, useAtomValue } from "jotai";
import { Updater } from "use-immer";
import { Info } from "lucide-react";
import type { Liquid, LiquidData } from "@/python/structSpecs/LevelTypes";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Globals } from "@/data/globals/globals";
import { SelectedWaterNub } from "@/data/water/waterAtoms";
import { FIXED_LIQUID_HEIGHTS, supportsFixedHeightLiquid, WATER_FLAG_FIXED_HEIGHT } from "@/data/water/fixedHeightLiquid";
import { MapSelection } from "../shared/MapSelection";
import { PointCoordinateFields } from "../shared/PointCoordinateFields";
import { describePathPoint } from "../shared/mapEntryLabels";
import {
  addWaterBodyNub,
  canDeleteWaterBodyNub,
  deleteWaterBodyNub,
  getActiveWaterNubs,
  setWaterBodyFixedHeight,
  updateWaterBodyHotspot,
  updateWaterBodyNub,
} from "./waterMenuState";

interface WaterBodyDetailsProps {
  readonly liquidData: LiquidData;
  readonly setLiquidData: Updater<LiquidData>;
  readonly body: Liquid;
  readonly bodyIndex: number;
}

function FixedHeightToggle({ body, bodyIndex, setLiquidData }: Omit<WaterBodyDetailsProps, "liquidData">) {
  const isFixed = (body.flags & WATER_FLAG_FIXED_HEIGHT) !== 0;
  return (
    <div>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span>Use fixed world height</span>
        <Switch checked={isFixed} onCheckedChange={(checked) => setLiquidData((draft) => setWaterBodyFixedHeight(draft, bodyIndex, checked))} />
      </label>
      {isFixed && <p className="mt-1 text-xs text-gray-400">Fixed height: {FIXED_LIQUID_HEIGHTS[0]} world units</p>}
    </div>
  );
}

const hotspotLegend = (
  <span className="flex items-center gap-1">
    Hotspot position
    <Tooltip>
      <TooltipTrigger asChild>
        <Info aria-label="About the hotspot" className="h-3.5 w-3.5 shrink-0 cursor-help text-gray-400" />
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-xs">
        The liquid&apos;s height is determined by sampling the terrain height at this hotspot position and adding the
        liquid&apos;s Y offset to it.
      </TooltipContent>
    </Tooltip>
  </span>
);

export function WaterBodyDetails({ liquidData, setLiquidData, body, bodyIndex }: WaterBodyDetailsProps) {
  const globals = useAtomValue(Globals);
  const [selectedNub, setSelectedNub] = useAtom(SelectedWaterNub);
  const nubs = getActiveWaterNubs(body);
  const selectedNubData = selectedNub === null ? undefined : nubs[selectedNub];

  return (
    <>
      {supportsFixedHeightLiquid(globals.GAME_TYPE) && (
        <FixedHeightToggle body={body} bodyIndex={bodyIndex} setLiquidData={setLiquidData} />
      )}
      <MapSelection
        label="Water point"
        selected={selectedNub ?? undefined}
        onSelect={(index) => setSelectedNub(index ?? null)}
        entries={nubs.map((_, index) => ({ index, label: describePathPoint(index) }))}
        preserveOrder
      />
      <div className="grid gap-2 md:grid-cols-2">
        <PointCoordinateFields
          legend={hotspotLegend}
          name="Hotspot"
          x={body.hotSpotX}
          z={body.hotSpotZ}
          onChange={(axis, value) => setLiquidData((draft) => updateWaterBodyHotspot(draft, bodyIndex, axis, value))}
        />
        {selectedNubData && selectedNub !== null && (
          <PointCoordinateFields
            legend={`${describePathPoint(selectedNub)} position`}
            name="Water point"
            x={selectedNubData[0]}
            z={selectedNubData[1]}
            onChange={(axis, value) =>
              setLiquidData((draft) => updateWaterBodyNub(draft, bodyIndex, selectedNub, axis === "x" ? 0 : 1, value))
            }
          />
        )}
      </div>
      <div className="mt-auto flex w-full gap-2">
        <Button className="flex-1" onClick={() => setLiquidData((draft) => addWaterBodyNub(draft, bodyIndex, globals.LIQD_NUBS))}>
          Add Point
        </Button>
        <Button
          className="flex-1"
          variant="destructive"
          disabled={!canDeleteWaterBodyNub(liquidData, bodyIndex)}
          onClick={() => setLiquidData((draft) => deleteWaterBodyNub(draft, bodyIndex))}
        >
          Remove Last Point
        </Button>
      </div>
    </>
  );
}

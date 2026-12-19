/**
 * Otto Matic-specific Tiles Menu
 *
 * Includes Electric Floor options specific to Otto Matic
 */

import { useAtom, useSetAtom } from "jotai";
import { Updater } from "use-immer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TileViewMode, TileViews } from "../../data/tiles/tileAtoms";
import { CanvasView, CanvasViewMode } from "@/data/canvasView/canvasViewAtoms";
import { HeaderData } from "@/python/structSpecs/LevelTypes";
import { getOttoTileTabValue, getTileViewForTab, shouldForceTwoDForTileView } from "@/editor/gameViews/tilesMenuState";
import { TopologyBrushPanel } from "../subviews/tiles/brush/TopologyBrushPanel";
import { FlagBrushPanel } from "../subviews/tiles/brush/FlagBrushPanel";

const flagDescriptions: Partial<Record<TileViews, string>> = {
  [TileViews.Flags]: "Click on the map to mark tiles as empty (white) or not empty (black).",
  [TileViews.ElectricFloor0]: "Click on the map to mark tiles as Electric Floor 1 (white) or not (black).",
  [TileViews.ElectricFloor1]: "Click on the map to mark tiles as Electric Floor 2 (white) or not (black).",
};

export function OttoMaticTilesMenu({
  headerData,
  setHeaderData,
}: {
  headerData: HeaderData;
  setHeaderData: Updater<HeaderData>;
}) {
  const [tileView, setTileView] = useAtom(TileViewMode);
  const setCanvasViewMode = useSetAtom(CanvasViewMode);
  const flagDescription = flagDescriptions[tileView];

  return (
    <div className="editor-tabbed-menu flex min-w-0 flex-col gap-2">
      <Tabs
        value={getOttoTileTabValue(tileView)}
        onValueChange={(value) => {
          const nextTileView = getTileViewForTab(value);
          setTileView(nextTileView);
          if (shouldForceTwoDForTileView(nextTileView)) setCanvasViewMode(CanvasView.TWO_D);
        }}
      >
        <TabsList className="editor-subnavbar grid w-full min-w-0 grid-flow-col auto-cols-fr gap-2 overflow-clip">
          <TabsTrigger className="w-full min-w-0 truncate" value="topology">Topology</TabsTrigger>
          <TabsTrigger className="w-full min-w-0 truncate" value="flags">Empty Tiles</TabsTrigger>
          <TabsTrigger className="w-full min-w-0 truncate" value="electric0">Electric Floor 1</TabsTrigger>
          <TabsTrigger className="w-full min-w-0 truncate" value="electric1">Electric Floor 2</TabsTrigger>
        </TabsList>
      </Tabs>

      {tileView === TileViews.Topology && <TopologyBrushPanel headerData={headerData} setHeaderData={setHeaderData} />}
      {flagDescription !== undefined && <FlagBrushPanel description={flagDescription} />}
    </div>
  );
}

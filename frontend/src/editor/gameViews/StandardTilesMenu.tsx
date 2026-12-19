/**
 * Standard Tiles Menu
 *
 * For games that use standard supertile-based terrain (Bugdom 2, Nanosaur 2, Cro-Mag, Billy Frontier)
 * Has topology editing and empty tile flags, but no electric floor options
 */

import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Updater } from "use-immer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TileViewMode, TileViews } from "../../data/tiles/tileAtoms";
import { CanvasView, CanvasViewMode } from "@/data/canvasView/canvasViewAtoms";
import { HeaderData, TerrainData } from "@/python/structSpecs/LevelTypes";
import { Globals } from "@/data/globals/globals";
import { hasAccessibleOverlayData, supportsAccessibilityOverlay } from "../utils/terrainAccessibility";
import { getSemanticTileAttributes } from "@/data/terrain/semanticTileAttributes";
import { SemanticTileAttributeControls } from "../subviews/tiles/SemanticTileAttributeControls";
import { TopologyBrushPanel } from "../subviews/tiles/brush/TopologyBrushPanel";
import { FlagBrushPanel } from "../subviews/tiles/brush/FlagBrushPanel";
import { useAccessibilityOverlayGuard } from "../subviews/tiles/brush/useAccessibilityOverlayGuard";

function getStandardTabValue(tileView: TileViews): string {
  if (tileView === TileViews.Topology) return "topology";
  if (tileView === TileViews.Attributes) return "attributes";
  return "flags";
}

function getStandardTileView(tab: string): TileViews {
  if (tab === "topology") return TileViews.Topology;
  if (tab === "attributes") return TileViews.Attributes;
  return TileViews.Flags;
}

export function StandardTilesMenu({
  headerData,
  setHeaderData,
  terrainData,
}: {
  headerData: HeaderData;
  setHeaderData: Updater<HeaderData>;
  terrainData: TerrainData;
}) {
  const [tileView, setTileView] = useAtom(TileViewMode);
  const setCanvasViewMode = useSetAtom(CanvasViewMode);
  const globals = useAtomValue(Globals);
  const semanticAttributes = getSemanticTileAttributes(globals.GAME_TYPE);

  const canShowAccessibilityOverlay = hasAccessibleOverlayData(
    globals.GAME_TYPE,
    headerData?.Hedr?.[1000]?.obj,
    terrainData.YCrd?.[1000]?.obj,
    terrainData.YCrd?.[1001]?.obj,
  );
  useAccessibilityOverlayGuard(canShowAccessibilityOverlay);

  return (
    <div className="editor-tabbed-menu flex flex-col gap-2">
      <Tabs
        value={getStandardTabValue(tileView)}
        onValueChange={(tab) => {
          const next = getStandardTileView(tab);
          setTileView(next);
          if (next !== TileViews.Topology) setCanvasViewMode(CanvasView.TWO_D);
        }}
      >
        <TabsList className="editor-subnavbar grid grid-flow-col auto-cols-fr gap-2 w-full overflow-clip">
          <TabsTrigger className="w-full" value="topology">Topology</TabsTrigger>
          <TabsTrigger className="w-full" value="flags">Empty Tiles</TabsTrigger>
          {semanticAttributes.length > 0 && (
            <TabsTrigger className="w-full" value="attributes">Attributes</TabsTrigger>
          )}
        </TabsList>
      </Tabs>

      {tileView === TileViews.Topology && (
        <TopologyBrushPanel
          headerData={headerData}
          setHeaderData={setHeaderData}
          showAccessibilityToggle={supportsAccessibilityOverlay(globals.GAME_TYPE) && canShowAccessibilityOverlay}
        />
      )}
      {tileView === TileViews.Flags && (
        <FlagBrushPanel description="Click on the map to mark tiles as empty (white) or not empty (black)." />
      )}
      {tileView === TileViews.Attributes && semanticAttributes.length > 0 && (
        <SemanticTileAttributeControls attributes={semanticAttributes} />
      )}
    </div>
  );
}

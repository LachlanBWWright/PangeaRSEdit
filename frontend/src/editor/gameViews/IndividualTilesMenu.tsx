/**
 * Individual Tiles Menu
 *
 * For games that use individual 32x32 tiles (Bugdom 1, Nanosaur 1)
 * Only has topology editing - no tile attribute flags
 */

import { useLayoutEffect } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Updater } from "use-immer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CurrentTopologyDualEditMode,
  CurrentTopologyLayerEditMode,
  TileViewMode,
  TileViews,
} from "../../data/tiles/tileAtoms";
import { CanvasView, CanvasViewMode } from "@/data/canvasView/canvasViewAtoms";
import { HeaderData, TerrainData } from "@/python/structSpecs/LevelTypes";
import { Game, Globals } from "@/data/globals/globals";
import { hasAccessibleOverlayData, supportsAccessibilityOverlay } from "../utils/terrainAccessibility";
import { hasCeilingHeightData } from "../utils/terrainCeiling";
import { getSemanticTileAttributes } from "@/data/terrain/semanticTileAttributes";
import { SemanticTileAttributeControls } from "../subviews/tiles/SemanticTileAttributeControls";
import { LevelScaleControl } from "../subviews/tiles/LevelScaleControl";
import { supportsLevelScale, supportsLevelScalePlacement, type LevelScaleMode } from "../utils/levelScaleState";
import { TopologyBrushPanel } from "../subviews/tiles/brush/TopologyBrushPanel";
import { useAccessibilityOverlayGuard } from "../subviews/tiles/brush/useAccessibilityOverlayGuard";
import { getTopologyValueLabel } from "../subviews/tiles/brush/topologyBrushOptions";
import {
  DualEditModeControl,
  RoofLayerSelects,
  ShowCeilingToggle,
  useRoofLayerSync,
} from "../subviews/tiles/brush/RoofLayerControls";

export function IndividualTilesMenu({
  headerData,
  setHeaderData,
  terrainData,
  onApplyLevelScale,
}: {
  headerData: HeaderData;
  setHeaderData: Updater<HeaderData>;
  terrainData: TerrainData;
  onApplyLevelScale?: (nextTileSize: number, mode: LevelScaleMode) => void;
}) {
  const [tileView, setTileView] = useAtom(TileViewMode);
  const setCanvasViewMode = useSetAtom(CanvasViewMode);
  const layerEditMode = useAtomValue(CurrentTopologyLayerEditMode);
  const dualEditMode = useAtomValue(CurrentTopologyDualEditMode);
  const globals = useAtomValue(Globals);
  const semanticAttributes = getSemanticTileAttributes(globals.GAME_TYPE);

  const hasRoofLayer = hasCeilingHeightData(globals.GAME_TYPE, terrainData);
  const canShowAccessibilityOverlay = hasAccessibleOverlayData(
    globals.GAME_TYPE,
    headerData?.Hedr?.[1000]?.obj,
    terrainData.YCrd?.[1000]?.obj,
    terrainData.YCrd?.[1001]?.obj,
  );

  // Synchronously reset to 2D topology view before the first paint so the
  // correct canvas mode is active when the layout is first drawn.
  // Jotai setters are stable references, so this only runs once on mount.
  useLayoutEffect(() => {
    setTileView(TileViews.Topology);
    setCanvasViewMode(CanvasView.TWO_D);
  }, [setTileView, setCanvasViewMode]);
  useRoofLayerSync(hasRoofLayer);
  useAccessibilityOverlayGuard(canShowAccessibilityOverlay);

  return (
    <div className="editor-tabbed-menu flex flex-col gap-2 p-1">
      {semanticAttributes.length > 0 && (
        <Tabs
          value={tileView === TileViews.Attributes ? "attributes" : "topology"}
          onValueChange={(value) => {
            setTileView(value === "attributes" ? TileViews.Attributes : TileViews.Topology);
            setCanvasViewMode(CanvasView.TWO_D);
          }}
        >
          <TabsList className="editor-subnavbar grid grid-cols-2 gap-2 w-full overflow-clip">
            <TabsTrigger className="w-full" value="topology">Topology</TabsTrigger>
            <TabsTrigger className="w-full" value="attributes">Attributes</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      {tileView === TileViews.Topology && (
        <TopologyBrushPanel
          headerData={headerData}
          setHeaderData={setHeaderData}
          valueLabel={getTopologyValueLabel(layerEditMode, dualEditMode)}
          layerControls={hasRoofLayer && <RoofLayerSelects />}
          boundsControls={
            supportsLevelScale(globals.GAME_TYPE) &&
            onApplyLevelScale && (
              <LevelScaleControl
                tileSize={headerData.Hedr[1000].obj.tileSize}
                supportsPlacementBehavior={supportsLevelScalePlacement(globals.GAME_TYPE)}
                onApply={onApplyLevelScale}
              />
            )
          }
          modeControls={hasRoofLayer && <DualEditModeControl />}
          showAccessibilityToggle={supportsAccessibilityOverlay(globals.GAME_TYPE) && canShowAccessibilityOverlay}
          threeDControls={globals.GAME_TYPE === Game.BUGDOM && <ShowCeilingToggle hasRoofLayer={hasRoofLayer} />}
        />
      )}
      {tileView === TileViews.Attributes && semanticAttributes.length > 0 && (
        <SemanticTileAttributeControls attributes={semanticAttributes} />
      )}
    </div>
  );
}

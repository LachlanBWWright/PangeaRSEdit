import type { Updater } from "use-immer";
import type { GlobalsInterface } from "@/data/globals/globals";
import type { HeaderData, TerrainData } from "@/python/structSpecs/LevelTypes";
import { getGameFeatures } from "@/editor/utils/gameFeatures";
import {
  supportsLevelScale,
  supportsLevelScalePlacement,
  type LevelScaleMode,
} from "@/editor/utils/levelScaleState";
import { CheckpointPanel } from "../checkpoints/CheckpointPanel";
import { CroMagPathPanel } from "../paths/CroMagPathPanel";
import { LevelScaleControl } from "../tiles/LevelScaleControl";
import { getSupertileCounts } from "./supertileResizeGuards";

interface SupertileLevelPanelProps {
  readonly globals: GlobalsInterface;
  readonly headerData: HeaderData;
  readonly setHeaderData: Updater<HeaderData>;
  readonly terrainData: TerrainData;
  readonly setTerrainData: Updater<TerrainData>;
  readonly selectedTile: number;
  readonly selectedTextureId: number;
  readonly onApplyLevelScale: (nextTileSize: number, mode: LevelScaleMode) => void;
}

export function SupertileLevelPanel({
  globals,
  headerData,
  setHeaderData,
  terrainData,
  setTerrainData,
  selectedTile,
  selectedTextureId,
  onApplyLevelScale,
}: SupertileLevelPanelProps) {
  const hedr = headerData.Hedr[1000].obj;
  const features = getGameFeatures(globals.GAME_TYPE);
  const supertileCounts = getSupertileCounts(hedr.mapWidth, hedr.mapHeight, globals.TILES_PER_SUPERTILE);
  const levelDataProps = { headerData, setHeaderData, terrainData, setTerrainData };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-2 overflow-auto pr-1">
      <div className="flex flex-col gap-1 text-sm">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <p>Supertiles Wide: {supertileCounts.width}</p>
          <p>Supertiles High: {supertileCounts.height}</p>
          <p>Unique Supertiles: {hedr.numUniqueSupertiles}</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <p>Current Tile: #{selectedTile}</p>
          <p>Texture ID: {selectedTextureId}</p>
        </div>
      </div>
      {supportsLevelScale(globals.GAME_TYPE) && (
        <div className="border-t border-gray-600 pt-2">
          <LevelScaleControl
            tileSize={hedr.tileSize}
            supportsPlacementBehavior={supportsLevelScalePlacement(globals.GAME_TYPE)}
            onApply={onApplyLevelScale}
          />
        </div>
      )}
      {features.hasCheckpoints && (
        <div className="border-t border-gray-600 pt-2">
          <CheckpointPanel {...levelDataProps} />
        </div>
      )}
      {features.hasPaths && (
        <div className="border-t border-gray-600 pt-2">
          <CroMagPathPanel {...levelDataProps} />
        </div>
      )}
    </div>
  );
}

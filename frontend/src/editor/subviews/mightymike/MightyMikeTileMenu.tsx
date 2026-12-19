import { useAtomValue } from "jotai";
import { useMemo, useRef, useState } from "react";
import type { Result } from "neverthrow";
import { toast } from "sonner";
import type { Updater } from "use-immer";
import { SelectedTile } from "@/data/supertiles/supertileAtoms";
import { HeaderData, TerrainData } from "@/python/structSpecs/LevelTypes";
import {
  createCloseEditorHandler,
  createSetManualTilePaletteSelectionHandler,
  createUpdateCollisionPropertyHandler,
  createUpdatePaletteAttributeHandler,
} from "./MightyMikeTileMenuHandlers";
import {
  computeSelectedPaletteTile,
  getCurrentTileImageIndex,
  getFileFromInputEvent,
  getNumber,
  getCollisionProperties,
  isPaletteTileInUse,
  isArray,
  isRecord,
} from "./MightyMikeTileMenuUtils";
import {
  getCurrentTileCanvas,
  getEffectiveSelectedTile,
  getPaletteTileAttributes,
  getTotalTileCount,
} from "./mightyMikeTileMenuState";
import { MightyMikeTileMenuEditors } from "./MightyMikeTileMenuEditors";
import { TileBrushPanel } from "@/editor/subviews/tileBrushes/TileBrushPanel";
import { MightyMikeTileOperationsPanel } from "./MightyMikeTileOperationsPanel";
import { MightyMikePalettePanel } from "./MightyMikePalettePanel";
import { MightyMikeTileInspectorPanel } from "./MightyMikeTileInspectorPanel";
import { MenuEmptyState } from "../MenuEmptyState";
import { getTileInfoRows } from "./mightyMikeTileInspectorState";
import { TileSelectionModePanel } from "../shared/TileSelectionModePanel";
import { MightyMikeBehaviorBrushPanel } from "./MightyMikeBehaviorBrushPanel";
import {
  addBlankPaletteTile,
  applyPaletteTransform,
  removeSelectedPaletteTile,
  replaceSelectedMapTile,
  savePaletteTileEdit,
  uploadPaletteTile,
  type PaletteActionContext,
  type PaletteActionOutcome,
} from "./mightyMikePaletteActions";

const EMPTY_PALETTE_ATTRIBUTES: Readonly<Record<string, number>> = {
  flags: 0,
  p0: 0,
  p1: 0,
  p2: 0,
  p3: 0,
  p4: 0,
};

interface MightyMikeTileMenuProps {
  mode: "visual" | "behavior";
  headerData: HeaderData;
  terrainData: TerrainData;
  setTerrainData: Updater<TerrainData>;
  mapImages: HTMLCanvasElement[];
  setMapImages: (newCanvases: HTMLCanvasElement[]) => void;
}

function getMightyMikeTileValues(terrainData: TerrainData): unknown[] {
  const metadata = isRecord(terrainData._metadata) ? terrainData._metadata : undefined;
  const entry = metadata && isRecord(metadata[1000]) ? metadata[1000] : undefined;
  const obj = entry && isRecord(entry.obj) ? entry.obj : undefined;
  return obj && isArray(obj.mightyMikeTileValues) ? obj.mightyMikeTileValues : [];
}

function reportPaletteAction(
  result: Result<PaletteActionOutcome, string>,
  selectPalette: (palette: number) => void,
): boolean {
  if (result.isErr()) {
    toast.error(result.error);
    return false;
  }
  if (result.value.selectPalette !== undefined) selectPalette(result.value.selectPalette);
  toast.success(result.value.message);
  return true;
}

export function MightyMikeTileMenu({
  mode,
  headerData,
  terrainData,
  setTerrainData,
  mapImages,
  setMapImages,
}: MightyMikeTileMenuProps) {
  const selectedTile = useAtomValue(SelectedTile);
  const [manualTilePaletteSelection, setManualTilePaletteSelection] = useState<{
    tile: number;
    palette: number;
  } | null>(null);
  const [isEditingPaletteTile, setIsEditingPaletteTile] = useState(false);
  const paletteUploadInputRef = useRef<HTMLInputElement>(null);

  const header = headerData.Hedr[1000].obj;
  const layr = useMemo(() => terrainData.Layr?.[1000]?.obj ?? [], [terrainData.Layr]);
  const xlatTable = terrainData.Xlat?.[1000]?.obj;
  const mightyMikeTileValuesArray = getMightyMikeTileValues(terrainData);

  const { mapWidth, mapHeight } = header;
  const totalTiles = getTotalTileCount(mapWidth, mapHeight);
  const effectiveSelectedTile = getEffectiveSelectedTile(selectedTile, totalTiles);

  const selectedPaletteTile = useMemo(
    () => computeSelectedPaletteTile(effectiveSelectedTile, layr, xlatTable, mapImages.length, manualTilePaletteSelection),
    [effectiveSelectedTile, layr, xlatTable, mapImages.length, manualTilePaletteSelection],
  );
  const currentImageIndex = getCurrentTileImageIndex(effectiveSelectedTile, layr, xlatTable, mapImages.length);
  const collisionProps = getCollisionProperties(effectiveSelectedTile, mightyMikeTileValuesArray);
  const currentTileCanvas = getCurrentTileCanvas(mapImages, currentImageIndex);
  const currentPaletteAttributes = getPaletteTileAttributes(terrainData, selectedPaletteTile);
  const paletteTileIsInUse = useMemo(
    () => isPaletteTileInUse(layr, selectedPaletteTile, xlatTable),
    [layr, selectedPaletteTile, xlatTable],
  );
  const tileInfoRows = useMemo(
    () =>
      getTileInfoRows({
        mapWidth,
        mapHeight,
        totalTiles,
        mapImagesLength: mapImages.length,
        effectiveSelectedTile,
        layr,
        currentImageIndex,
        hasXlatTable: Boolean(xlatTable),
      }),
    [mapWidth, mapHeight, totalTiles, mapImages.length, effectiveSelectedTile, layr, currentImageIndex, xlatTable],
  );

  const actionContext: PaletteActionContext = {
    terrainData,
    setTerrainData,
    mapImages,
    setMapImages,
    selectedPaletteTile,
    effectiveSelectedTile,
  };
  const selectPalette = (palette: number) => setManualTilePaletteSelection({ tile: effectiveSelectedTile, palette });
  const report = (result: Result<PaletteActionOutcome, string>) => reportPaletteAction(result, selectPalette);

  const handleUploadPaletteTile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = getFileFromInputEvent(event);
    if (!file) return;
    if (report(await uploadPaletteTile(actionContext, file))) event.target.value = "";
  };
  const handleManualTilePaletteSelection = createSetManualTilePaletteSelectionHandler(
    setManualTilePaletteSelection,
    effectiveSelectedTile,
  );

  if (totalTiles <= 0) {
    return (
      <MenuEmptyState title="No Map Tiles" description="This level doesn't contain any map tiles to edit." fillHeight />
    );
  }

  return (
    <>
      {mode === "visual" ? (
        <div className="grid h-full min-h-0 gap-3 p-3 xl:grid-cols-3">
          <div className="min-h-0 overflow-auto pr-1 xl:border-r xl:border-gray-700 xl:pr-3">
            <TileSelectionModePanel
              game="mightymike"
              individualTile={
                <MightyMikeTileOperationsPanel
                  currentImageIndex={currentImageIndex}
                  currentTileCanvas={currentTileCanvas}
                  selectedPaletteTile={selectedPaletteTile}
                  handleRotateTile={() => report(applyPaletteTransform(actionContext, "rotate"))}
                  handleFlipTileHorizontal={() => report(applyPaletteTransform(actionContext, "flipX"))}
                  handleFlipTileVertical={() => report(applyPaletteTransform(actionContext, "flipY"))}
                />
              }
              stampLibrary={<TileBrushPanel game="mightymike" mapImages={mapImages} xlatTable={xlatTable} />}
            />
          </div>

          <div className="min-h-0 overflow-hidden xl:border-r xl:border-gray-700 xl:px-3">
            <MightyMikePalettePanel
              mapImages={mapImages}
              selectedPaletteTile={selectedPaletteTile}
              isPaletteTileInUse={paletteTileIsInUse}
              paletteUploadInputRef={paletteUploadInputRef}
              setIsEditingPaletteTile={setIsEditingPaletteTile}
              handleUploadPaletteTile={handleUploadPaletteTile}
              handleAddPaletteTile={() => report(addBlankPaletteTile(actionContext))}
              handleRemovePaletteTile={() => report(removeSelectedPaletteTile(actionContext, paletteTileIsInUse))}
              handleReplaceTile={() => report(replaceSelectedMapTile(actionContext))}
              onSelectPaletteTile={handleManualTilePaletteSelection}
            />
          </div>

          <div className="min-h-0 overflow-auto xl:pl-3">
            <p className="mb-1 text-xs font-bold text-gray-300">Shared behavior for image #{selectedPaletteTile}</p>
            <MightyMikeTileInspectorPanel
              showCellMask={false}
              showTileBehavior
              mapWidth={mapWidth}
              mapHeight={mapHeight}
              totalTiles={totalTiles}
              mapImagesLength={mapImages.length}
              effectiveSelectedTile={effectiveSelectedTile}
              layr={layr}
              currentImageIndex={currentImageIndex}
              xlatTable={xlatTable}
              collisionProps={collisionProps}
              mightyMikeTileValuesArrayLength={mightyMikeTileValuesArray.length}
              currentTileAttributes={currentPaletteAttributes ?? EMPTY_PALETTE_ATTRIBUTES}
              handleUpdateCollisionProperty={createUpdateCollisionPropertyHandler(setTerrainData, effectiveSelectedTile)}
              handleUpdateTileAttribute={createUpdatePaletteAttributeHandler(setTerrainData, selectedPaletteTile)}
              getNumber={getNumber}
            />
            <div className="my-2 grid grid-cols-2 gap-x-2 text-[11px] text-gray-400">
              {tileInfoRows.slice(3).map((row) => <span key={row}>{row}</span>)}
            </div>
          </div>
        </div>
      ) : (
        <MightyMikeBehaviorBrushPanel />
      )}

      <MightyMikeTileMenuEditors
        isEditingPaletteTile={isEditingPaletteTile}
        selectedPaletteTile={selectedPaletteTile}
        mapImages={mapImages}
        onClosePaletteEditor={createCloseEditorHandler(setIsEditingPaletteTile)}
        onSavePaletteTileEdit={async (edited) => {
          if (report(savePaletteTileEdit(actionContext, edited))) setIsEditingPaletteTile(false);
        }}
      />
    </>
  );
}

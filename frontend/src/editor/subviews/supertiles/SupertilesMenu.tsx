import { useAtomValue } from "jotai";
import { Layer, Stage } from "react-konva";
import { SelectedTile } from "../../../data/supertiles/supertileAtoms";
import { Updater } from "use-immer";
import {
  HeaderData,
  TerrainData,
  ItemData,
  FenceData,
  SplineData,
  LiquidData,
  isSupertileEmpty,
} from "@/python/structSpecs/LevelTypes";
import { useRef, useState } from "react";
import { Globals } from "../../../data/globals/globals";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Edit } from "lucide-react";
import { downloadSelectedTile, downloadMapImage } from "./supertileUtils";
import { ImageEditor } from "@/components/ImageEditor";
import { ImageDisplay, ImageDropzone } from "./SupertileMenuParts";
import { loadImageIntoCanvas, setSelectedTileBlank, withImageDataCanvas } from "./SupertileMenuHelpers";
import { WholeMapTextureEditor } from "./WholeMapTextureEditor";
import {
  applyCanvasToWholeMap,
  buildWholeMapEditorImage,
  canEditTileTexture,
  updateSelectedTileTexture,
} from "@/editor/subviews/supertiles/supertileMenuState";
import { MenuEmptyState } from "../MenuEmptyState";
import type { LevelScaleMode } from "@/editor/utils/levelScaleState";
import { buildTerrainEntityOverlay } from "./terrainEntityOverlay";
import { SupertileLevelPanel } from "./SupertileLevelPanel";

/**
 * Standard Supertile Menu for games with STgd-based terrain
 * (Otto Matic, Bugdom 2, Nanosaur 2, Cro-Mag Rally, Billy Frontier)
 *
 * For Bugdom 1 and Nanosaur 1 which use individual tiles, use BugdomTileMenu instead.
 */
export function SupertileMenu({
  headerData,
  setHeaderData,
  terrainData,
  setTerrainData,
  mapImages,
  setMapImages,
  onApplyLevelScale,
  itemData,
  fenceData,
  splineData,
  liquidData,
}: {
  mapImages: HTMLCanvasElement[];
  setMapImages: (newCanvases: HTMLCanvasElement[]) => void;
  headerData: HeaderData;
  setHeaderData: Updater<HeaderData>;
  terrainData: TerrainData;
  itemData: ItemData | null;
  fenceData: FenceData | null;
  splineData: SplineData | null;
  liquidData: LiquidData | null;
  setTerrainData: Updater<TerrainData>;
  onApplyLevelScale: (nextTileSize: number, mode: LevelScaleMode) => void;
}) {
  const selectedTile = useAtomValue(SelectedTile);
  const hedr = headerData.Hedr[1000].obj;
  const globals = useAtomValue(Globals);
  const tileUploadInputRef = useRef<HTMLInputElement>(null);
  const mapUploadInputRef = useRef<HTMLInputElement>(null);
  const [tileEditorOpen, setTileEditorOpen] = useState(false);
  const [mapEditorOpen, setMapEditorOpen] = useState(false);
  const [mapEditorImageUrl, setMapEditorImageUrl] = useState("");
  const [mapEditorOverlay, setMapEditorOverlay] = useState<HTMLCanvasElement | null>(null);

  // Check if STgd exists
  if (!terrainData.STgd?.[1000]?.obj) {
    return (
      <MenuEmptyState
        title="No Supertile Grid"
        description="This level doesn't contain supertile grid data to edit."
        fillHeight
      />
    );
  }

  // Now TypeScript knows STgd exists
  const stgd = terrainData.STgd[1000].obj;

  const updateSelectedTileFromCanvas = (canvas: HTMLCanvasElement) => {
    const result = updateSelectedTileTexture(
      selectedTile,
      stgd,
      mapImages,
      canvas,
    );
    if ("error" in result) {
      toast.error(result.error);
      return;
    }

    setMapImages(result.mapImages);
    toast.success("Selected tile texture updated");
  };

  const applyCanvasToMap = (
    canvas: HTMLCanvasElement,
    mode: "non-empty" | "regenerate-all",
  ) => {
    applyCanvasToWholeMap(
      canvas,
      mode,
      headerData,
      globals,
      mapImages,
      setTerrainData,
      setMapImages,
      setHeaderData,
    );
  };

  const handleEditTileTexture = () => {
    const canEdit = canEditTileTexture(selectedTile, stgd, mapImages);
    if (!canEdit.ok) {
      toast.error(canEdit.error);
      return;
    }
    setTileEditorOpen(true);
  };

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-2 overflow-hidden">
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-2 overflow-y-auto md:grid-cols-3 md:grid-rows-1 md:overflow-hidden">
        <div className="flex h-full min-h-0 min-w-0 flex-col gap-2">
          <p>Replace Selected Tile ({selectedTile})</p>
          <ImageDropzone
            inputRef={tileUploadInputRef}
            label="Drop tile image or click to browse"
            accept="image/*"
            disabled={
              selectedTile >= stgd.length ||
              !stgd[selectedTile] ||
              isSupertileEmpty(stgd[selectedTile])
            }
            onFile={async (file) => {
              const canvas = await loadImageIntoCanvas(
                file,
                globals.SUPERTILE_TEXMAP_SIZE,
                globals.SUPERTILE_TEXMAP_SIZE,
              );
              if (canvas) {
                updateSelectedTileFromCanvas(canvas);
              }
            }}
          />
          {/* Edit button in same group as upload */}
          <div className="flex w-full gap-2">
            <Button
              className="flex-1"
              size="sm"
              variant="outline"
              onClick={handleEditTileTexture}
              disabled={
                !stgd[selectedTile] || isSupertileEmpty(stgd[selectedTile])
              }
            >
              <Edit className="mr-1 h-4 w-4" />
              Edit
            </Button>
          </div>
          <Stage width={170} height={170} className="mx-auto">
            <Layer>
              <ImageDisplay
                size={170}
                image={
                  mapImages[stgd[selectedTile]?.superTileId ?? 0] ?? undefined
                }
              />
            </Layer>
          </Stage>
        </div>
        <div className="flex h-full min-h-0 min-w-0 flex-col gap-2">
          <p>Upload Image For Whole Map</p>
          <ImageDropzone
            inputRef={mapUploadInputRef}
            label="Drop map image or click to browse"
            accept="image/*"
            onFile={async (file) => {
              const canvas = await loadImageIntoCanvas(
                file,
                globals.SUPERTILE_TEXMAP_SIZE *
                  (hedr.mapWidth / globals.TILES_PER_SUPERTILE),
                globals.SUPERTILE_TEXMAP_SIZE *
                  (hedr.mapHeight / globals.TILES_PER_SUPERTILE),
              );
              if (canvas) {
                applyCanvasToMap(canvas, "regenerate-all");
              }
            }}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const imageDataUrl = buildWholeMapEditorImage(
                headerData,
                globals,
                stgd,
                mapImages,
              );
              if (!imageDataUrl) {
                return;
              }
              setMapEditorImageUrl(imageDataUrl);
              setMapEditorOverlay(
                buildTerrainEntityOverlay({
                  width: globals.SUPERTILE_TEXMAP_SIZE * (hedr.mapWidth / globals.TILES_PER_SUPERTILE),
                  height: globals.SUPERTILE_TEXMAP_SIZE * (hedr.mapHeight / globals.TILES_PER_SUPERTILE),
                  itemData,
                  fenceData,
                  splineData,
                  liquidData,
                }),
              );
              setMapEditorOpen(true);
            }}
          >
            Edit whole map in texture editor
          </Button>
          <div className="flex-1" />
          <Button
            size="sm"
            variant="destructive"
            disabled={
              selectedTile >= stgd.length ||
              !stgd[selectedTile] ||
              isSupertileEmpty(stgd[selectedTile])
            }
            onClick={() => {
              setSelectedTileBlank(selectedTile, globals, setTerrainData);
            }}
          >
            Set to Blank
          </Button>
          <p>Download Selected Tile</p>
          <Button
            size="sm"
            onClick={() => {
              const tileEntry = stgd[selectedTile];
              if (tileEntry) {
                downloadSelectedTile(
                  mapImages,
                  tileEntry.superTileId,
                  selectedTile,
                );
              }
            }}
          >
            Download
          </Button>
          <p>Download Image For Whole Map</p>
          <Button
            size="sm"
            onClick={() =>
              downloadMapImage(mapImages, headerData, terrainData, globals)
            }
          >
            Download
          </Button>
        </div>
        <SupertileLevelPanel
          globals={globals}
          headerData={headerData}
          setHeaderData={setHeaderData}
          terrainData={terrainData}
          setTerrainData={setTerrainData}
          selectedTile={selectedTile}
          selectedTextureId={stgd[selectedTile]?.superTileId || 0}
          onApplyLevelScale={onApplyLevelScale}
        />
      </div>
      <ImageEditor
        isOpen={tileEditorOpen}
        onClose={() => setTileEditorOpen(false)}
        imageUrl={
          mapImages[stgd[selectedTile]?.superTileId ?? 0]?.toDataURL(
            "image/png",
          ) ?? ""
        }
        imageName={`Tile ${selectedTile}`}
        onSave={async (editedImageData) =>
          withImageDataCanvas(editedImageData, updateSelectedTileFromCanvas)
        }
      />
      <WholeMapTextureEditor
        isOpen={mapEditorOpen}
        onClose={() => {
          setMapEditorOpen(false);
          setMapEditorOverlay(null);
        }}
        imageUrl={mapEditorImageUrl}
        overlayImage={mapEditorOverlay}
        applyCanvasToMap={applyCanvasToMap}
      />
    </div>
  );
}

import { err, errAsync, ok, type Result, type ResultAsync } from "neverthrow";
import type { Updater } from "use-immer";
import type { TerrainData } from "@/python/structSpecs/LevelTypes";
import { removePaletteTile, type TileImageTransform } from "./MightyMikeTileMenuUtils";
import {
  applySelectedTileLogicalIndex,
  findOrCreateLogicalIndexForImage,
  isValidPaletteTileIndex,
} from "./mightyMikeTileMenuState";
import {
  createMightyMikePaletteCanvas,
  findMatchingMightyMikePaletteTile,
  loadAndQuantizeMightyMikeTile,
  quantizeMightyMikeCanvas,
  quantizeMightyMikeTile,
  renderMightyMikePaletteIndices,
  transformMightyMikePaletteIndices,
} from "./mightyMikePaletteQuantization";
import { getMightyMikePaletteTileState, replaceMightyMikePaletteTileIndices } from "./mightyMikePaletteTileState";

export interface PaletteActionContext {
  readonly terrainData: TerrainData;
  readonly setTerrainData: Updater<TerrainData>;
  readonly mapImages: HTMLCanvasElement[];
  readonly setMapImages: (canvases: HTMLCanvasElement[]) => void;
  readonly selectedPaletteTile: number;
  readonly effectiveSelectedTile: number;
}

export interface PaletteActionOutcome {
  readonly message: string;
  /** Palette image to show as selected for the current map tile after the action. */
  readonly selectPalette?: number;
}

const INVALID_PALETTE_TILE = "Invalid palette tile selected";

const transformMessages: Record<TileImageTransform, string> = {
  rotate: "Tile rotated",
  flipX: "Tile mirrored horizontally",
  flipY: "Tile mirrored vertically",
};

function replaceImageAt(ctx: PaletteActionContext, index: number, canvas: HTMLCanvasElement, indices: number[]): void {
  const nextImages = [...ctx.mapImages];
  nextImages[index] = canvas;
  ctx.setMapImages(nextImages);
  ctx.setTerrainData((data) => {
    replaceMightyMikePaletteTileIndices(data, index, indices);
  });
}

export function replaceSelectedMapTile(ctx: PaletteActionContext): Result<PaletteActionOutcome, string> {
  const { selectedPaletteTile, effectiveSelectedTile } = ctx;
  if (!isValidPaletteTileIndex(selectedPaletteTile, ctx.mapImages.length) || !ctx.mapImages[selectedPaletteTile]) {
    return err(INVALID_PALETTE_TILE);
  }
  ctx.setTerrainData((data) => {
    const logicalIndex = findOrCreateLogicalIndexForImage(data, selectedPaletteTile);
    if (logicalIndex !== null) applySelectedTileLogicalIndex(data, effectiveSelectedTile, logicalIndex);
  });
  return ok({ message: `Tile ${effectiveSelectedTile} replaced` });
}

function getSourceIndices(ctx: PaletteActionContext, sourceCanvas: HTMLCanvasElement): Result<number[], string> {
  return getMightyMikePaletteTileState(ctx.terrainData).andThen((state) => {
    const stored = state.paletteIndices[ctx.selectedPaletteTile];
    if (stored) return ok([...stored]);
    return quantizeMightyMikeCanvas(sourceCanvas, state.palette, state.transparencyColors).map((q) => q.indices);
  });
}

/**
 * Transforms are applied to a copy of the palette image so other map tiles that share the source image keep
 * their orientation; an identical existing image is reused instead of adding a duplicate.
 */
export function applyPaletteTransform(
  ctx: PaletteActionContext,
  transform: TileImageTransform,
): Result<PaletteActionOutcome, string> {
  const { selectedPaletteTile, effectiveSelectedTile, mapImages } = ctx;
  if (!isValidPaletteTileIndex(selectedPaletteTile, mapImages.length)) return err(INVALID_PALETTE_TILE);
  const sourceCanvas = mapImages[selectedPaletteTile];
  if (!sourceCanvas) return err("Palette tile image not found");

  return getMightyMikePaletteTileState(ctx.terrainData).andThen((state) =>
    getSourceIndices(ctx, sourceCanvas)
      .andThen((source) => transformMightyMikePaletteIndices(source, transform))
      .andThen((indices) =>
        renderMightyMikePaletteIndices(indices, state.palette, state.transparencyColors)
          .andThen(createMightyMikePaletteCanvas)
          .map((canvas) => ({ indices, canvas, existing: findMatchingMightyMikePaletteTile(state.paletteIndices, indices) })),
      )
      .map(({ indices, canvas, existing }) => {
        const target = existing ?? mapImages.length;
        if (existing === null) ctx.setMapImages([...mapImages, canvas]);
        ctx.setTerrainData((data) => {
          if (existing === null) replaceMightyMikePaletteTileIndices(data, target, indices);
          const logicalIndex = findOrCreateLogicalIndexForImage(data, target, selectedPaletteTile);
          if (logicalIndex !== null) applySelectedTileLogicalIndex(data, effectiveSelectedTile, logicalIndex);
        });
        return { message: transformMessages[transform], selectPalette: target };
      }),
  );
}

export function uploadPaletteTile(ctx: PaletteActionContext, file: File): ResultAsync<PaletteActionOutcome, string> {
  if (!isValidPaletteTileIndex(ctx.selectedPaletteTile, ctx.mapImages.length)) return errAsync(INVALID_PALETTE_TILE);
  return getMightyMikePaletteTileState(ctx.terrainData)
    .asyncAndThen((state) => loadAndQuantizeMightyMikeTile(file, state.palette, state.transparencyColors))
    .map(({ canvas, indices }) => {
      replaceImageAt(ctx, ctx.selectedPaletteTile, canvas, indices);
      return { message: `Palette tile #${ctx.selectedPaletteTile} replaced and quantized` };
    });
}

export function savePaletteTileEdit(ctx: PaletteActionContext, edited: ImageData): Result<PaletteActionOutcome, string> {
  return getMightyMikePaletteTileState(ctx.terrainData)
    .andThen((state) =>
      quantizeMightyMikeTile({ rgba: edited.data, palette: state.palette, transparencyColors: state.transparencyColors }),
    )
    .andThen((quantized) => createMightyMikePaletteCanvas(quantized.rgba).map((canvas) => ({ canvas, quantized })))
    .map(({ canvas, quantized }) => {
      replaceImageAt(ctx, ctx.selectedPaletteTile, canvas, quantized.indices);
      return { message: `Edited and quantized palette tile #${ctx.selectedPaletteTile}` };
    });
}

export function addBlankPaletteTile(ctx: PaletteActionContext): Result<PaletteActionOutcome, string> {
  return getMightyMikePaletteTileState(ctx.terrainData).andThen((state) => {
    const blankIndices = new Array<number>(32 * 32).fill(state.transparencyColors[0] ?? 0);
    return renderMightyMikePaletteIndices(blankIndices, state.palette, state.transparencyColors)
      .andThen(createMightyMikePaletteCanvas)
      .map((canvas) => {
        const newImageIndex = ctx.mapImages.length;
        ctx.setMapImages([...ctx.mapImages, canvas]);
        ctx.setTerrainData((data) => {
          replaceMightyMikePaletteTileIndices(data, newImageIndex, blankIndices);
        });
        return { message: `Added palette tile #${newImageIndex}`, selectPalette: newImageIndex };
      });
  });
}

export function removeSelectedPaletteTile(ctx: PaletteActionContext, inUse: boolean): Result<PaletteActionOutcome, string> {
  if (!isValidPaletteTileIndex(ctx.selectedPaletteTile, ctx.mapImages.length)) return err(INVALID_PALETTE_TILE);
  if (inUse) return err("Cannot remove a palette tile that is still in use");
  removePaletteTile(ctx.selectedPaletteTile, ctx.mapImages, ctx.setMapImages, ctx.setTerrainData);
  return ok({ message: "Palette tile removed", selectPalette: Math.max(0, ctx.selectedPaletteTile - 1) });
}

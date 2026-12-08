import { decodePVRTC2 } from "@/modelParsers/decodePVRTC4";
import {
  airWingsSupertilePixels,
  airWingsTilesPerSupertile,
  type AirWingsTerrain,
} from "@/modelParsers/parseAirWingsTerrain";

export type AirWingsTerrainLayer = "textures" | "elevation";

function drawTextures(canvas: HTMLCanvasElement, terrain: AirWingsTerrain) {
  const tileSize = airWingsSupertilePixels;
  const previewTileSize = Math.max(1, Math.floor(1024 / Math.max(terrain.width, terrain.height)));
  canvas.width = terrain.width * previewTileSize;
  canvas.height = terrain.height * previewTileSize;
  const context = canvas.getContext("2d");
  const tileCanvas = canvas.ownerDocument.createElement("canvas");
  tileCanvas.width = tileSize;
  tileCanvas.height = tileSize;
  const tileContext = tileCanvas.getContext("2d");
  if (!context || !tileContext) return;
  const tileImage = tileContext.createImageData(tileSize, tileSize);
  context.imageSmoothingQuality = "high";
  terrain.textures.forEach((bytes, index) => {
    if (!bytes) return;
    tileImage.data.set(decodePVRTC2(bytes, tileSize, tileSize));
    tileContext.putImageData(tileImage, 0, 0);
    const x = index % terrain.width;
    const y = Math.floor(index / terrain.width);
    // The texture rows use OpenGL's bottom-left origin.
    context.setTransform(1, 0, 0, -1, x * previewTileSize, (y + 1) * previewTileSize);
    context.drawImage(tileCanvas, 0, 0, previewTileSize, previewTileSize);
  });
}

function drawElevations(canvas: HTMLCanvasElement, terrain: AirWingsTerrain) {
  canvas.width = terrain.width * airWingsTilesPerSupertile + 1;
  canvas.height = terrain.height * airWingsTilesPerSupertile + 1;
  const context = canvas.getContext("2d");
  if (!context) return;
  const image = context.createImageData(canvas.width, canvas.height);
  let low = Infinity;
  let high = -Infinity;
  for (const height of terrain.elevations) {
    low = Math.min(low, height);
    high = Math.max(high, height);
  }
  const range = high - low;
  terrain.elevations.forEach((height, index) => {
    const gray = range === 0 ? 128 : Math.round((height - low) / range * 255);
    image.data.set([gray, gray, gray, 255], index * 4);
  });
  context.putImageData(image, 0, 0);
}

export function drawAirWingsTerrain(canvas: HTMLCanvasElement, terrain: AirWingsTerrain, layer: AirWingsTerrainLayer) {
  if (layer === "textures") drawTextures(canvas, terrain);
  else drawElevations(canvas, terrain);
}

import { err, ResultAsync, type Result } from "neverthrow";
import { z } from "zod";
import { parseAirWingsSkeletonHeader } from "@/modelParsers/airWingsHeaders";
import { parseAirWingsTerrain, type AirWingsTerrain } from "@/modelParsers/parseAirWingsTerrain";
import { parseBG3D } from "@/modelParsers/parseBG3D";
import { hasBG3XSignature } from "@/modelParsers/normalizeBG3X";
import { mapErr } from "@/utils/mapErr";

export const importParserSchema = z.enum(["level", "bg3x", "air-wings-terrain", "air-wings-skeleton"]);
export type ImportParser = z.infer<typeof importParserSchema>;
type InspectionParser = Exclude<ImportParser, "level">;

export interface FileInspection {
  fields: readonly { label: string; value: string | number }[];
  detail: string;
  terrain?: AirWingsTerrain;
}

function inspectBytes(buffer: ArrayBuffer, parser: InspectionParser): Result<FileInspection, string> {
  switch (parser) {
    case "air-wings-terrain":
      return parseAirWingsTerrain(buffer).map((terrain) => ({
        terrain,
        fields: [
          { label: "Supertile grid", value: `${terrain.width} × ${terrain.height}` },
          { label: "Placed items", value: terrain.items.length },
          { label: "Fences", value: terrain.fences.length },
          { label: "Splines", value: terrain.splines.length },
        ],
        detail: "Read-only preview of the imported terrain.",
      }));
    case "air-wings-skeleton":
      return parseAirWingsSkeletonHeader(buffer).map(({ modelFileName }) => ({
        fields: [{ label: "Referenced model", value: modelFileName }],
        detail: "Skeleton animation data is not yet supported.",
      }));
    case "bg3x":
      if (!hasBG3XSignature(buffer)) {
        return err("The file does not have a BG3X signature.");
      }
      return parseBG3D(buffer, undefined, { allowBG3X: true }).map((model) => ({
        fields: [
          { label: "Materials", value: model.materials.length },
          { label: "Decoded PVRTC and ETC1 textures", value: model.bg3xCompressedTextures?.length ?? 0 },
        ],
        detail: "Open the file in Model Viewer to see the textured model.",
      }));
  }
}

export function inspectImportedFile(file: File, parser: InspectionParser): ResultAsync<FileInspection, string> {
  return ResultAsync.fromPromise(file.arrayBuffer(), mapErr)
    .andThen((buffer) => inspectBytes(buffer, parser));
}

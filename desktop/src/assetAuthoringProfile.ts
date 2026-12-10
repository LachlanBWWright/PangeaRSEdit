import type { GameId } from "@pangea/desktop-contracts";
import { nativeSkeletonLimits } from "@pangea/model-codec/node";

const targets: Record<GameId, { target: string; format: "3dmf" | "bg3d" } | null> = {
  OttoMatic: { target: "ottomatic", format: "bg3d" },
  Bugdom: { target: "bugdom", format: "3dmf" },
  Bugdom2: { target: "bugdom2", format: "bg3d" },
  Nanosaur: { target: "nanosaur", format: "3dmf" },
  Nanosaur2: { target: "nanosaur2", format: "bg3d" },
  CroMagRally: { target: "cromag", format: "bg3d" },
  BillyFrontier: { target: "billyfrontier", format: "bg3d" },
  MightyMike: null,
};

const references: Record<GameId, string[]> = {
  OttoMatic: ["Corn", "Tomato"],
  Bugdom: ["DoodleBug", "WaterBug"],
  Bugdom2: ["Flea", "Roach"],
  Nanosaur: ["Diloph", "Ptera"],
  Nanosaur2: ["raptor", "ramphor"],
  CroMagRally: ["Beetle", "Dragon"],
  BillyFrontier: ["Bandito", "Shorty"],
  MightyMike: ["bargain2", "candy2"],
};

export function nativeModelTarget(game: GameId) {
  return targets[game];
}

export function describeAssetAuthoring(game: GameId) {
  const model = nativeModelTarget(game);
  const stockReferences = references[game].map((name) => ({
    name,
    files: model ? [`Data/Skeletons/${name}.${model.format}`, `Data/Skeletons/${name}.skeleton.rsrc`]
      : [`Data/Shapes/${name}.shapes`, "Data/Images/border.tga"],
  }));
  return {
    game,
    nativeFormat: model?.format ?? "shapes",
    codecTarget: model?.target ?? null,
    skeletonCompanionExtension: model ? ".skeleton.rsrc" : null,
    skeletonLimits: model ? nativeSkeletonLimits(model.target) : null,
    stockReferences,
    stockReferenceAccess: "Use read_stock_asset_reference to retrieve each listed file from installed stock data. On disk the paths start at the game's Data folder.",
    suggestedSkills: model
      ? ["blender-core", "blender-game-optimization", "blender-export-pipelines", "blender-asset-qa"]
      : [],
    referenceConversion: model
      ? `pangea-model convert "Data/Skeletons/${references[game][0]}.${model.format}" reference.glb`
      : null,
    workflow: model ? [
      "Load the target game's actual textured stock asset and its skeleton. Match camera angle and apparent size when comparing silhouettes, texture detail and triangle counts.",
      "Build connected geometry across continuous anatomy. Keep functional joints and intentional separate pieces such as wheels or eyes. Review the mesh in wireframe and in its most extreme animated poses.",
      "Export a self-contained GLB with linear texture filtering. Apply size and orientation in the authoring scene before exporting a rigged model. Use one owning joint per vertex for native skinning.",
      "Use preflight_glb_model before import. Check conversion warnings, then import, review and accept the model. Inspect the skeleton to verify names, durations and events before placing the object.",
    ] : [
      "Decode native Shapes references using the actual gameplay HUD palette and compare sprites at 1× scale.",
      "Prepare indexed directional frames and verify their masks, origins and animation indices in the Shapes workflow. The MCP GLB importer is for 3D game targets.",
    ],
    animation: model ? {
      ticksPerSecond: 30,
      terminalEvents: { stop: 0, loop: 1 },
      guidance: "Match a cycle's first and last poses. Set Loop on the final key tick for a cycle, or Stop for a one-shot; use reimport_model_asset to apply event recipes. Review native poses because the converter uses Euler interpolation.",
    } : null,
  };
}

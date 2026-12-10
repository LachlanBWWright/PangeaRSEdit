import { inspectModelFile } from "@pangea/model-codec/node";
import { err, ok } from "neverthrow";
import { z } from "zod";
import { failure, projectPath } from "./files.ts";
import type { ProjectStore } from "./projectStore.ts";

const inspectionSchema = z.object({
  skins: z.array(z.object({ name: z.string(), joints: z.number() })),
  animations: z.array(z.object({
    name: z.string(),
    durationSeconds: z.number(),
    events: z.array(z.object({ time: z.number(), type: z.number(), value: z.number() })),
  })),
});

const ottoGuide = {
  ticksPerSecond: 30,
  eventTypes: ["Stop", "Loop", "Zigzag", "Go to marker", "Set marker", "Play sound", "Set flag", "Clear flag", "Pause"],
  setup: [
    "For a cycle, match the first and last poses and place a Loop event at the last key tick with value 0.",
    "For a one-shot clip, place a Stop event at the last key tick with value 0. Lua can then switch to the next clip.",
    "A Set marker event at a positive tick changes the loop start. Without it, Loop returns to tick 0.",
    "Set playback speed to world movement speed divided by the planted foot's backward speed at 1x playback.",
    "Use reimport_model_asset with the current recipe and change animationEvents. Each supplied clip replaces its entire event list.",
  ],
};

export async function inspectAssetSkeleton(project: ProjectStore, id: string) {
  const root = project.folder();
  if (!root) return err(failure("Open a project first", "no-project"));
  const assets = await project.assets.list();
  if (assets.isErr()) return err(assets.error);
  const asset = assets.value.find((entry) => entry.id === id);
  if (!asset) return err(failure("Unknown project asset", "missing"));
  if (!asset.outputs.skeleton) return err(failure("This asset has no native skeleton companion", "missing"));
  const model = await projectPath(root, asset.outputs.model);
  if (model.isErr()) return err(model.error);
  const skeleton = await projectPath(root, asset.outputs.skeleton);
  if (skeleton.isErr()) return err(skeleton.error);
  const inspected = await inspectModelFile(model.value, { skeleton: skeleton.value });
  if (project.folder() !== root) return err(failure("Project changed during skeleton inspection", "conflict"));
  if (inspected.isErr()) return err(failure(inspected.error, "conversion"));
  const parsed = inspectionSchema.safeParse(inspected.value);
  if (!parsed.success) return err(failure("Invalid skeleton inspection data", "conversion"));
  const guide = asset.game === "OttoMatic" ? ottoGuide : null;
  return ok({
    id, revision: asset.revision, game: asset.game, skeleton: asset.outputs.skeleton, recipe: asset.recipe, guide,
    skins: parsed.data.skins,
    clips: parsed.data.animations.map((clip, index) => ({
      ...clip, index,
      lastKeyTick: guide ? Math.round(clip.durationSeconds * guide.ticksPerSecond) : null,
      events: clip.events.map((event) => ({ ...event, name: guide?.eventTypes[event.type] ?? null })),
    })),
  });
}

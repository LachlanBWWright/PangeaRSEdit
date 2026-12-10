import { z } from "zod";
import { err, ok, type Result } from "neverthrow";
import { levelAuthoring, projectSnapshotSchema, type ProjectSnapshot } from "@pangea/desktop-contracts";
import { DataType } from "@/data/globals/globals";
import { createBlankLevel } from "@/data/levelTemplates";
import { createBlankMapImagesForGame } from "@/editor/IntroPrompt/canvasUtils";
import { GAME_PORT_CONFIGS, getLevelIndex } from "@/editor/utils/gamePortConfig";
import { nativeLevelNumber } from "@/editor/utils/previewLevelNumbers";
import { createScriptWorkspaceContext, ensureScriptWorkspace } from "@/editor/subviews/scripts/scriptWorkspaceState";
import { DESKTOP_GAMES } from "./games";
import { desktopRequest } from "./client";
import { loadProjectScripts, prepareProjectSave, type LevelProjectInput } from "./projectBuild";
import { loadProjectLevel, readProjectFiles } from "./projectLoad";
import { prepareNativeTest } from "./projectTest";
import { readBoundAssets } from "./projectAssetBindings";
import { prepareProjectScripts } from "./scriptProjectActions";

const noUpdate = () => undefined;

export async function loadSavedLevel(project: ProjectSnapshot, id: string): Promise<Result<LevelProjectInput, string>> {
  const level = project.manifest.levels.find((entry) => entry.id === id);
  if (!level) return err("Unknown level ID.");
  return loadProjectLevel(project, level, {
    setGlobals: noUpdate, setMapFile: noUpdate, setMapImagesFile: noUpdate, setMapImages: noUpdate, setData: noUpdate,
  });
}

export async function saveAgentLevel(project: ProjectSnapshot, id: string | null, input: LevelProjectInput) {
  const prepared = await prepareProjectSave(project, id, input);
  if (prepared.isErr()) return err(prepared.error);
  const { manifest, files, removed, level } = prepared.value;
  const saved = await desktopRequest({ operation: "project.save", revision: project.revision, manifest, files, removed,
    agentFolder: project.folder }, projectSnapshotSchema);
  return saved.isErr() ? err(saved.error.message) : ok({ revision: saved.value.revision, level });
}

export async function saveAgentLevelScripts(project: ProjectSnapshot, id: string, input: LevelProjectInput) {
  const level = project.manifest.levels.find((entry) => entry.id === id);
  if (!level) return err("Unknown level ID.");
  const prepared = await prepareProjectScripts(project, input.workspace);
  if (prepared.isErr()) return err(prepared.error);
  const bindings = input.workspace.levels[input.workspace.context.levelKey];
  const path = `.pangea/levels/${id}/bindings.json`;
  const files = [...prepared.value.files];
  if (bindings) files.push({ path, bytes: new TextEncoder().encode(JSON.stringify(bindings)) });
  const updated = { ...level, files: [...level.files.filter((entry) => entry !== path), ...(bindings ? [path] : [])] };
  const removed = bindings ? prepared.value.removed : [...prepared.value.removed, ...level.files.filter((entry) => entry === path)];
  const manifest = { ...project.manifest, levels: project.manifest.levels.map((entry) => entry.id === id ? updated : entry) };
  const saved = await desktopRequest({ operation: "project.save", revision: project.revision, manifest, files, removed,
    agentFolder: project.folder }, projectSnapshotSchema);
  return saved.isErr() ? err(saved.error.message) : ok({ revision: saved.value.revision, level: updated });
}

export async function createAgentLevel(project: ProjectSnapshot, args: z.output<typeof levelAuthoring.create_level>) {
  const game = DESKTOP_GAMES.find((entry) => entry.id === project.manifest.game);
  if (!game) return err("Unknown project game.");
  const globals = game.globals;
  if (!GAME_PORT_CONFIGS[globals.GAME_TYPE].levels.some((level) => getLevelIndex(level) === args.baseLevel))
    return err("The game does not have that base level.");
  if (project.manifest.levels.length >= 512) return err("A project supports up to 512 levels.");
  const blank = createBlankLevel(globals.GAME_TYPE, { width: args.width, height: args.height, includePlayerStart: args.playerStart });
  if (blank.isErr()) return err(blank.error);
  const { headerData, terrainData } = blank.value;
  const tiles = globals.DATA_TYPE === DataType.STANDARD ? terrainData.STgd?.[1000]?.obj.length ?? 1
    : terrainData.Xlat?.[1000]?.obj.length ?? args.width * args.height;
  const tileSize = globals.DATA_TYPE === DataType.STANDARD ? globals.SUPERTILE_TEXMAP_SIZE : globals.TILE_SIZE;
  if (tiles * tileSize * tileSize > 16 * 1024 * 1024) return err("Choose smaller dimensions for a blank level.");
  const scriptContext = createScriptWorkspaceContext(globals, nativeLevelNumber(globals.GAME_TYPE, args.baseLevel));
  const paths = project.files.filter((file) => file.path.startsWith("Data/Scripts/") || file.path === ".luarc.json");
  const files = await readProjectFiles(project, paths.map((file) => file.path));
  if (files.isErr()) return err(files.error.message);
  const scripts = await loadProjectScripts(files.value, scriptContext);
  if (scripts.isErr()) return err(scripts.error);
  const workspace = scripts.value ?? ensureScriptWorkspace({}, scriptContext);
  return saveAgentLevel(project, null, {
    globals, data: blank.value, baseLevel: args.baseLevel, mapFile: new File([], args.name), workspace,
    mapImages: createBlankMapImagesForGame(globals, headerData, terrainData),
  });
}

export async function playtestAgentLevel(project: ProjectSnapshot, id: string, input: LevelProjectInput) {
  const prepared = await prepareNativeTest(input);
  if (prepared.isErr()) return err(prepared.error);
  const assets = await readProjectFiles(project, project.files.filter((file) => file.path.startsWith("Data/") && !file.path.startsWith("Data/Scripts/")).map((file) => file.path));
  if (assets.isErr()) return err(assets.error.message);
  const bound = await readBoundAssets(project, id);
  if (bound.isErr()) return err(bound.error);
  const outputs = new Map([...assets.value, ...prepared.value.files, ...bound.value].map((file) => [file.path, file]));
  const result = await desktopRequest({ operation: "games.test", game: project.manifest.game,
    args: prepared.value.args, files: [...outputs.values()] }, z.void());
  return result.isErr() ? err(result.error.message) : ok({ launched: true });
}

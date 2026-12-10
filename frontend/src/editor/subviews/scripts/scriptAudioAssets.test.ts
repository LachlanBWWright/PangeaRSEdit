import { expect, it, vi } from "vitest";
import { okAsync } from "neverthrow";
import {
  BillyFrontierGlobals, Bugdom2Globals, BugdomGlobals, CroMagGlobals, MightyMikeGlobals,
  Nanosaur2Globals, NanosaurGlobals, OttoGlobals,
} from "@/data/globals/globals";
import { listScriptAudio, scriptAudioPath, setScriptAudio, validateScriptWav } from "./scriptAudioAssets";
import { buildScriptPackageFiles, createScriptWorkspaceContext, ensureScriptWorkspace } from "./scriptWorkspaceState";

vi.mock("./scriptLuaValidation", () => ({ validateLuaWorkspace: () => okAsync(undefined) }));

function pcmWave() {
  const bytes = new Uint8Array(48);
  const header = new DataView(bytes.buffer);
  header.setUint32(0, 0x52494646);
  header.setUint32(4, 40, true);
  header.setUint32(8, 0x57415645);
  header.setUint32(12, 0x666d7420);
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, 22050, true);
  header.setUint32(28, 44100, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  header.setUint32(36, 0x64617461);
  header.setUint32(40, 4, true);
  return bytes;
}

const games = [BillyFrontierGlobals, Bugdom2Globals, BugdomGlobals, CroMagGlobals, MightyMikeGlobals,
  Nanosaur2Globals, NanosaurGlobals, OttoGlobals];

it.each(games)("keeps project audio in the compiled native script package for game $GAME_TYPE", async (game) => {
  const initial = ensureScriptWorkspace({}, createScriptWorkspaceContext(game, 0));
  const bytes = pcmWave();
  const path = scriptAudioPath("chomp");
  const workspace = setScriptAudio(initial, "chomp", bytes);
  if (workspace.isErr()) return expect.fail(workspace.error);
  expect(listScriptAudio(workspace.value)).toEqual([{ id: "chomp", sound: "custom.chomp", bytes: bytes.length, path }]);
  const pack = await buildScriptPackageFiles(workspace.value);
  if (pack.isErr()) return expect.fail(pack.error);
  expect(pack.value.find((file) => file.path === path)?.bytes).toEqual(bytes);
});

it("rejects unsafe paths, compressed samples, and chunks that extend past EOF", () => {
  const bytes = pcmWave();
  const path = scriptAudioPath("chomp");
  expect(validateScriptWav(scriptAudioPath("../test"), bytes).isErr()).toBe(true);
  const header = new DataView(bytes.buffer);
  header.setUint16(20, 2, true);
  expect(validateScriptWav(path, bytes).isErr()).toBe(true);
  header.setUint16(20, 1, true);
  header.setUint32(40, 1024, true);
  expect(validateScriptWav(path, bytes).isErr()).toBe(true);
});

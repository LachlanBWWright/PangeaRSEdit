import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { expect, it } from "vitest";
import {
  BillyFrontierGlobals, Bugdom2Globals, BugdomGlobals, CroMagGlobals, Game,
  MightyMikeGlobals, Nanosaur2Globals, NanosaurGlobals, OttoGlobals,
} from "@/data/globals/globals";
import { parseLevelBuffer, parseNanosaur1Buffer } from "@/data/mapRoundtrip/parseLevel";
import { parseMightyMikeMap } from "@/modelParsers/parseMightyMike";
import { validateLevelPlayability } from "@/validation/levelPlayability";
import { getLevelLaunchIssues, getLevelObjectiveIssues } from "@/validation/levelObjectives";
import { inferPreviewLevelFromFilename } from "@/editor/utils/gamePortConfig";

const games = [
  { globals: OttoGlobals, directory: "ottoMatic", count: 10 },
  { globals: BugdomGlobals, directory: "bugdom", count: 10 },
  { globals: Bugdom2Globals, directory: "bugdom2", count: 9 },
  { globals: NanosaurGlobals, directory: "nanosaur", count: 2 },
  { globals: Nanosaur2Globals, directory: "nanosaur2", count: 9 },
  { globals: CroMagGlobals, directory: "croMag", count: 17 },
  { globals: BillyFrontierGlobals, directory: "billyFrontier", count: 6 },
  { globals: MightyMikeGlobals, directory: "mightyMike", count: 15 },
];

for (const { globals, directory, count } of games) {
  it(`accepts playable bundled maps for ${globals.GAME_NAME}`, async () => {
    const terrain = join("public/assets", directory, "terrain");
    const game = globals.GAME_TYPE;
    const suffix = game === Game.NANOSAUR ? /\.ter$/i
      : game === Game.MIGHTY_MIKE ? /\.map-[123]$/i : /\.ter\.rsrc$/i;
    const files = (await readdir(terrain)).filter((name) => suffix.test(name));
    expect(files).toHaveLength(count);
    const failures: string[] = [];
    for (const name of files) {
      const bytes = Uint8Array.from(await readFile(join(terrain, name))).buffer;
      const parsed = game === Game.MIGHTY_MIKE
        ? parseMightyMikeMap(bytes).map(({ items }) => ({ Itms: { 1000: { obj: items } } }))
        : game === Game.NANOSAUR ? parseNanosaur1Buffer(bytes, globals)
          : await parseLevelBuffer(bytes, { structSpecs: globals.STRUCT_SPECS, includeTypes: ["Itms", "Spln", "SpIt", "CkPt"] });
      if (parsed.isErr()) {
        failures.push(`${name}: ${String(parsed.error)}`);
        continue;
      }
      const result = validateLevelPlayability(parsed.value, game, name !== "Title.ter.rsrc");
      if (result.isErr()) failures.push(`${name}: ${result.error}`);
      if (name === "Title.ter.rsrc") continue;
      const level = inferPreviewLevelFromFilename(game, name);
      if (level === undefined && game !== Game.NANOSAUR && game !== Game.MIGHTY_MIKE) {
        failures.push(`${name}: no launch profile`);
        continue;
      }
      const launch = level === undefined ? [] : getLevelLaunchIssues(parsed.value, game, level);
      const objectives = getLevelObjectiveIssues(parsed.value, game, level);
      failures.push(...[...launch, ...objectives].map((issue) => `${name}: ${issue}`));
    }
    expect(failures).toEqual([]);
  }, 60_000);
}

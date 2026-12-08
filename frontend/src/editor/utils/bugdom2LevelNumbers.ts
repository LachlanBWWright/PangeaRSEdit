/**
 * Bugdom 2 level number definitions.
 *
 * Bugdom 2 supports levels 0–9 via the ?level=N URL parameter.
 * Terrain file names are inferred from the game source (Bugdom2-Android).
 */

import { Bugdom2LevelType } from "./levelType";

export interface Bugdom2LevelInfo {
  readonly levelNumber: Bugdom2LevelType;
  readonly name: string;
  readonly terrainFile: string;
}

export const BUGDOM2_LEVELS: readonly Bugdom2LevelInfo[] = [
  { levelNumber: Bugdom2LevelType.Garden, name: "Garden", terrainFile: "Level1_Garden.ter" },
  { levelNumber: Bugdom2LevelType.SlimePit, name: "Sidewalk", terrainFile: "Level2_SideWalk.ter" },
  { levelNumber: Bugdom2LevelType.GarbageCan, name: "Doghouse", terrainFile: "Level3_DogHair.ter" },
  { levelNumber: Bugdom2LevelType.Culvert, name: "Culvert", terrainFile: "Level4_Culvert.ter" },
  { levelNumber: Bugdom2LevelType.Closet, name: "Playroom", terrainFile: "Level5_Playroom.ter" },
  { levelNumber: Bugdom2LevelType.Attic, name: "Closet", terrainFile: "Level6_Closet.ter" },
  { levelNumber: Bugdom2LevelType.Basement, name: "Basement", terrainFile: "Level7_Basement.ter" },
  { levelNumber: Bugdom2LevelType.GarbageDump, name: "Garbage", terrainFile: "Level8_Garbage.ter" },
  { levelNumber: Bugdom2LevelType.Kingdom, name: "Balsa", terrainFile: "Level9_Balsa.ter" },
  { levelNumber: Bugdom2LevelType.FinalBattle, name: "Park", terrainFile: "Level10_Park.ter" },
] satisfies readonly Bugdom2LevelInfo[];

export const DEFAULT_BUGDOM2_LEVEL: Bugdom2LevelType = Bugdom2LevelType.Garden;

export function inferLevelNumberFromFilename(
  filename: string,
): number | undefined {
  const raw = filename.split("/").pop() ?? filename;
  const base = raw.toLowerCase().replace(/\.rsrc$/, "");
  const match = BUGDOM2_LEVELS.find(
    (l) => base === l.terrainFile.toLowerCase(),
  );
  return match?.levelNumber;
}

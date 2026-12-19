import { BugdomGlobals, Bugdom2Globals, BillyFrontierGlobals, CroMagGlobals, Game, MightyMikeGlobals, Nanosaur2Globals, NanosaurGlobals, OttoGlobals } from "@/data/globals/globals";
import { View } from "@/editor/viewEnum";

export interface GameMenuConfig {
  readonly game: Game;
  readonly name: string;
  readonly levelUrl: string;
  readonly tabs: readonly { readonly label: string; readonly view: View }[];
}

const STANDARD_TABS = [
  { label: "Fences", view: View.fences },
  { label: "Water", view: View.water },
  { label: "Items", view: View.items },
  { label: "Splines", view: View.splines },
  { label: "Scripts", view: View.scripts },
  { label: "Tiles", view: View.tiles },
  { label: "Supertiles", view: View.supertiles },
] as const;

export const EDITOR_MENUS: readonly GameMenuConfig[] = [
  { game: Game.OTTO_MATIC, name: "Otto Matic", levelUrl: "/assets/ottoMatic/terrain/EarthFarm.ter", tabs: STANDARD_TABS },
  {
    game: Game.BUGDOM,
    name: "Bugdom",
    levelUrl: "/assets/bugdom/terrain/Lawn.ter",
    tabs: [
      { label: "Fences", view: View.fences },
      { label: "Items", view: View.items },
      { label: "Splines", view: View.splines },
      { label: "Scripts", view: View.scripts },
      { label: "Terrain", view: View.tiles },
      { label: "Visual Tiles", view: View.supertiles },
      { label: "Level Scale", view: View.vertexColors },
    ],
  },
  { game: Game.BUGDOM_2, name: "Bugdom 2", levelUrl: "/assets/bugdom2/terrain/Level1_Garden.ter", tabs: STANDARD_TABS },
  {
    game: Game.NANOSAUR,
    name: "Nanosaur",
    levelUrl: "/assets/nanosaur/terrain/Level1.ter",
    tabs: [
      { label: "Items", view: View.items },
      { label: "Scripts", view: View.scripts },
      { label: "Terrain", view: View.tiles },
      { label: "Visual Tiles", view: View.supertiles },
      { label: "Collision & Paths", view: View.collisionPath },
    ],
  },
  { game: Game.NANOSAUR_2, name: "Nanosaur 2", levelUrl: "/assets/nanosaur2/terrain/level1.ter", tabs: STANDARD_TABS },
  { game: Game.CRO_MAG, name: "Cro-Mag Rally", levelUrl: "/assets/croMag/terrain/StoneAge_Desert.ter", tabs: STANDARD_TABS },
  { game: Game.BILLY_FRONTIER, name: "Billy Frontier", levelUrl: "/assets/billyFrontier/terrain/town_shootout.ter", tabs: STANDARD_TABS },
  {
    game: Game.MIGHTY_MIKE,
    name: "Mighty Mike",
    levelUrl: "/assets/mightyMike/terrain/bargain.map-1",
    tabs: [
      { label: "Items", view: View.items },
      { label: "Scripts", view: View.scripts },
      { label: "Visual Tiles", view: View.supertiles },
      { label: "Behavior Tiles", view: View.tiles },
      { label: "Animations", view: View.animations },
    ],
  },
];

export const GLOBALS_BY_GAME = {
  [Game.OTTO_MATIC]: OttoGlobals,
  [Game.BUGDOM]: BugdomGlobals,
  [Game.BUGDOM_2]: Bugdom2Globals,
  [Game.NANOSAUR]: NanosaurGlobals,
  [Game.NANOSAUR_2]: Nanosaur2Globals,
  [Game.CRO_MAG]: CroMagGlobals,
  [Game.BILLY_FRONTIER]: BillyFrontierGlobals,
  [Game.MIGHTY_MIKE]: MightyMikeGlobals,
} as const;

/** Games whose editor exposes each data-backed tab, matching the production editor views. */
export const GAMES_WITH_FENCES = [Game.OTTO_MATIC, Game.BUGDOM, Game.BUGDOM_2, Game.NANOSAUR_2, Game.CRO_MAG, Game.BILLY_FRONTIER] as const;
export const GAMES_WITH_WATER = [Game.OTTO_MATIC, Game.BUGDOM_2, Game.NANOSAUR_2, Game.CRO_MAG, Game.BILLY_FRONTIER] as const;
export const GAMES_WITH_SPLINES = GAMES_WITH_FENCES;
export const GAMES_WITH_SUPERTILE_GRID = [Game.OTTO_MATIC, Game.BUGDOM_2, Game.NANOSAUR_2, Game.CRO_MAG, Game.BILLY_FRONTIER] as const;

export function findEditorMenuConfig(game: Game): GameMenuConfig | undefined {
  return EDITOR_MENUS.find((candidate) => candidate.game === game);
}

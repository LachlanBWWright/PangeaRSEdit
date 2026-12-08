import {
  defineItemParams,
  type ItemParams,
  type ItemParamsSource,
  type ParamDescription,
} from "./itemParams";
import { z } from "zod";

const unknown: ItemParams = {
  flags: "Unknown",
  p0: "Unknown",
  p1: "Unknown",
  p2: "Unknown",
  p3: "Unknown",
};

const unusedItemParams: ItemParamsSource = {
  flags: "Unused",
  p0: "Unused",
  p1: "Unused",
  p2: "Unused",
  p3: "Unused",
};

const keySlotOptions: Record<number, string> = {
  0: "Key slot 0",
  1: "Key slot 1",
  2: "Key slot 2",
  3: "Key slot 3",
  4: "Key slot 4",
  5: "Key slot 5",
};

const mightyMikeItemParamsSource: Partial<Record<number, ItemParamsSource>> = {
  0: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Caveman behavior (0=walker, 1=rock thrower, 2=roller)",
      options: { 0: "Walker", 1: "Rock thrower", 2: "Roller" },
      codeSample: {
        code: "switch(itemPtr->parm[0])",
        fileName: "src/Enemies/Jurassic/Enemy_CaveMan.c",
        lineNumber: 71,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Initial aim direction for roller cavemen; any nonzero value aims left",
      options: { 0: "Right", 1: "Left" },
      codeSample: {
        code: "newObj->AimFlag = itemPtr->parm[1];",
        fileName: "src/Enemies/Jurassic/Enemy_CaveMan.c",
        lineNumber: 125,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  // Item 1: Appear zone. The original add routine never reads any parm field.
  1: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  // Item 3: Fuzzy bunny. The original add routine never reads any parm field.
  3: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  4: {
    flags: "Unused",
    p0: {
      type: "Integer",
      description: "Initial triceratops sprite frame",
      min: 0,
      max: 11,
      codeSample: {
        code: "animNum = itemPtr->parm[0];",
        fileName: "src/Enemies/Jurassic/Enemy_Triceratops.c",
        lineNumber: 52,
      },
    },
    p1: {
      type: "Integer",
      description: "Movement distance in tiles",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj->TriceratopsDist = itemPtr->parm[1]*TILE_SIZE;",
        fileName: "src/Enemies/Jurassic/Enemy_Triceratops.c",
        lineNumber: 77,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  // Item 7: Dinosaur egg. The original add routine never reads any parm field.
  7: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  // Item 9: Rex. The original add routine never reads any parm field.
  9: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  13: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Clown behavior",
      options: { 0: "Walker", 1: "Pie thrower" },
      codeSample: {
        code: "switch(itemPtr->parm[0])",
        fileName: "src/Enemies/Clown/Enemy_Clown.c",
        lineNumber: 67,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  // Item 15: Health Powerup
  15: {
    flags: "Unused",
    p0: {
      type: "Integer",
      description:
        "Initial animation frame; the valid frame set depends on the active scene's food sprites",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj = MakeNewShape(group,type,itemPtr->parm[0],itemPtr->x,itemPtr->y,",
        fileName: "src/Misc/Bonus.c",
        lineNumber: 388,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  17: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Teleport marker role; only value 1 is a destination, all other raw values act as sources",
      options: { 0: "Source trigger", 1: "Destination (not rendered)" },
      codeSample: {
        code: "if (itemPtr->parm[0] == 1)",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 133,
      },
    },
    p1: {
      type: "Integer",
      description: "Matching identifier shared by its source and destination markers",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj->TeleportNum = itemPtr->parm[1];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 164,
      },
    },
    p2: {
      type: "Integer",
      description: "Custom horizontal trigger half-size; when both dimensions are zero, the default box is used",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj->LeftOff = -itemPtr->parm[2];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 152,
      },
    },
    p3: {
      type: "Integer",
      description: "Custom vertical trigger half-size; when both dimensions are zero, the default box is used",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj->TopOff = -itemPtr->parm[3];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 150,
      },
    },
  },

  // Item 18: Bargain-scene race car
  18: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Car-speed table index (0-13)",
      options: {
        0: "12 units per update",
        1: "4 units per update",
        2: "6 units per update",
        3: "8 units per update",
        4: "10 units per update",
        5: "12 units per update",
        6: "14 units per update",
        7: "16 units per update",
        8: "18 units per update",
        9: "20 units per update",
        10: "22 units per update",
        11: "24 units per update",
        12: "26 units per update",
        13: "28 units per update",
      },
      codeSample: {
        code: "GAME_ASSERT_MESSAGE(itemPtr->parm[0] >= 0 && itemPtr->parm[0] < kNumCarSpeeds",
        fileName: "src/Enemies/Bargain/RaceCar.c",
        lineNumber: 481,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  // Item 19: Key
  19: {
    flags: "Unused",
    p0: {
      type: "Integer",
      description: "Key animation frame; valid frames depend on the active scene's key sprites",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj = MakeNewShape(group,type,itemPtr->parm[0],itemPtr->x,itemPtr->y,",
        fileName: "src/Misc/Bonus.c",
        lineNumber: 453,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  20: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key slot required to open the clown door",
      options: keySlotOptions,
      codeSample: {
        code: "newObj->KeyNeeded = itemPtr->parm[0];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 246,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  21: {
    flags: "Unused",
    p0: {
      type: "Integer",
      description: "Moving-platform speed in 16.16 fixed-point units",
      min: 0,
      max: 255,
      codeSample: {
        code: "newObj->CandyMPlatSpeed = (long)itemPtr->parm[0]<<16;",
        fileName: "src/Misc/Traps.c",
        lineNumber: 361,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  22: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key slot required to open the candy door",
      options: keySlotOptions,
      codeSample: {
        code: "newObj->KeyNeeded = itemPtr->parm[0];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 286,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  31: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key slot required to open the Jurassic door",
      options: keySlotOptions,
      codeSample: {
        code: "newObj->KeyNeeded = itemPtr->parm[0];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 326,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  32: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Caramel behavior (zero walks; any nonzero value shoots)",
      options: { 0: "Walking", 1: "Shooting" },
      codeSample: {
        code: "if (itemPtr->parm[0] == 0)",
        fileName: "src/Enemies/Candy/Enemy_Carmel.c",
        lineNumber: 68,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  // Item 33: Weapon Powerup
  33: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Weapon type",
      options: {
        0: "Suction Cup", 1: "Cake", 2: "Oozie", 3: "R-Band", 4: "Toothpaste",
        5: "Tracer", 6: "Pixie Dust", 7: "Rock", 8: "Fire Hose", 9: "Elephant Gun",
        10: "Pie", 11: "Double Shot", 12: "Triple Shot", 13: "Flamethrower", 14: "Rocket Gun",
      },
      codeSample: {
        code: "newObj->Kind = itemPtr->parm[0];",
        fileName: "src/MeAndMo/Weapon.c",
        lineNumber: 174,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Whether this pickup is temporary; any nonzero raw value is temporary",
      options: { 0: "Permanent", 1: "Temporary" },
      codeSample: {
        code: "if (itemPtr->parm[1])",
        fileName: "src/MeAndMo/Weapon.c",
        lineNumber: 176,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },

  // Item 34: Misc Powerup
  34: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Miscellaneous powerup type",
      options: { 0: "Nuke", 1: "Freeze", 2: "Shield", 3: "Ring Shot", 4: "Speed", 5: "Free Dude" },
      codeSample: {
        code: "newObj->Kind = itemPtr->parm[0];",
        fileName: "src/Misc/Bonus.c",
        lineNumber: 555,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Whether this pickup is temporary; any nonzero raw value is temporary",
      options: { 0: "Permanent", 1: "Temporary" },
      codeSample: {
        code: "if (itemPtr->parm[1])",
        fileName: "src/Misc/Bonus.c",
        lineNumber: 557,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  // Item 28: Gummy bear. The original add routine never reads any parm field.
  28: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  // Item 35: Gumball. The original add routine never reads any parm field.
  35: {
    flags: "Unused",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  44: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key slot required to open the fairy door",
      options: keySlotOptions,
      codeSample: {
        code: "newObj->KeyNeeded = itemPtr->parm[0];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 444,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  45: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Battery aim direction",
      options: {
        0: "Up", 1: "Up-right", 2: "Right", 3: "Down-right", 4: "Down",
        5: "Down-left", 6: "Left", 7: "Up-left", 8: "Aim at player",
      },
      codeSample: {
        code: "if ((animNum = itemPtr->parm[0]) == 8)",
        fileName: "src/Enemies/Bargain/Enemy_Battery.c",
        lineNumber: 60,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  46: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Poison apple subtype",
      options: { 0: "Subtype 0", 1: "Subtype 1" },
      codeSample: {
        code: "newObj = MakeNewShape(GroupNum_FairyHealth,ObjType_FairyHealth,itemPtr->parm[0],",
        fileName: "src/Misc/Traps.c",
        lineNumber: 548,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  52: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key slot required to open the bargain door",
      options: keySlotOptions,
      codeSample: {
        code: "newObj->KeyNeeded = itemPtr->parm[0];",
        fileName: "src/Misc/Triggers.c",
        lineNumber: 365,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  54: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Hydrant spray direction",
      options: { 0: "Left", 1: "Right" },
      codeSample: {
        code: "newObj->HydrantDirection = itemPtr->parm[0];",
        fileName: "src/Misc/Traps.c",
        lineNumber: 581,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  // Item 55: Key Color
  55: {
    flags: "Unused",
    p0: {
      type: "TypeSelector",
      description: "Key-color animation frame; valid frames depend on the key-color sprites",
      options: { 0: "Frame 0", 1: "Frame 1", 2: "Frame 2", 3: "Frame 3", 4: "Frame 4", 5: "Frame 5" },
      codeSample: {
        code: "newObj = MakeNewShape(GroupNum_KeyColor,ObjType_KeyColor,itemPtr->parm[0],",
        fileName: "src/Misc/MiscAnims.c",
        lineNumber: 247,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

for (let itemType = 0; itemType <= 55; itemType += 1) {
  if (mightyMikeItemParamsSource[itemType] === undefined) {
    mightyMikeItemParamsSource[itemType] = unusedItemParams;
  }
}

const mightyMikeSceneSchema = z.enum([
  "jurassic",
  "candy",
  "fairy",
  "clown",
  "bargain",
]);

export type MightyMikeScene = z.infer<typeof mightyMikeSceneSchema>;

// Counts come from the active scene's shape tables at the native object-type indices.
const sceneFrameCounts: Record<
  MightyMikeScene,
  { health: number; keys: number }
> = {
  jurassic: { health: 2, keys: 6 },
  candy: { health: 2, keys: 6 },
  fairy: { health: 15, keys: 6 },
  clown: { health: 2, keys: 6 },
  bargain: { health: 2, keys: 6 },
};

function createFrameOptions(frameCount: number): Record<number, string> {
  const options: Record<number, string> = {};
  for (let frame = 0; frame < frameCount; frame += 1) {
    options[frame] = `Frame ${frame}`;
  }
  return options;
}

function withFrameOptions(
  params: ItemParams,
  description: string,
  frameCount: number,
): ItemParams {
  const param = params.p0;
  if (param === "Unknown" || param === "Unused") return params;

  const frameParam: ParamDescription = {
    type: "TypeSelector",
    description,
    options: createFrameOptions(frameCount),
    defaultCitation: param.defaultCitation,
    additionalCitations: param.additionalCitations,
  };
  return { ...params, p0: frameParam };
}

export const mightyMikeItemParams: Partial<Record<number, ItemParams>> =
  defineItemParams("mightymike", mightyMikeItemParamsSource);

/** Get param descriptions for a Mighty Mike item type, falling back to unknown. */
export function getMightyMikeItemParams(itemType: number): ItemParams {
  return mightyMikeItemParams[itemType] ?? unknown;
}

/** Resolve frame choices from the shape group selected by the current scene. */
export function getMightyMikeItemParamsForScene(
  itemType: number,
  scene: string | undefined,
): ItemParams {
  const params = getMightyMikeItemParams(itemType);
  const parsedScene = mightyMikeSceneSchema.safeParse(scene);
  if (!parsedScene.success) return params;

  const currentScene = parsedScene.data;
  if (itemType === 4 && currentScene === "jurassic") {
    return withFrameOptions(
      params,
      "Initial triceratops sprite frame",
      12,
    );
  }
  if (itemType === 15) {
    return withFrameOptions(
      params,
      "Health sprite frame for the active scene",
      sceneFrameCounts[currentScene].health,
    );
  }
  if (itemType === 19) {
    return withFrameOptions(
      params,
      "Key subtype/frame for the active scene",
      sceneFrameCounts[currentScene].keys,
    );
  }
  return params;
}

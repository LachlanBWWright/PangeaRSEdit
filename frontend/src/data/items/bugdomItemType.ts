import {
  ItemParams,
  ItemParamsSource,
  ParamDescriptionSource,
  defineItemParams,
} from "./itemParams";
import { BugdomLevelType } from "@/editor/utils/levelType";
import type { ItemParameterKey, ItemParameterValues } from "./itemParameterValues";

export enum ItemType {
  StartCoords, // My Start Coords
  LadyBugBonus, // 1: LadyBug Bonus
  Nut, // 2: Nut
  Enemy_BoxerFly, // 3: ENEMY: BOXERFLY
  Rock, // 4: Rock
  Clover, // 5: Clover
  Grass, // 6: Grass
  Weed, // 7: Weed
  SlugEnemy, // 8: Slug enemy
  Enemy_Ant, // 9: Ant
  SunFlower, // 10: Sunflower
  Cosmo, // 11: Cosmo
  Poppy, // 12: Poppy
  WallEnd, // 13: Wall End
  WaterPatch, // 14: Water Patch
  Enemy_FireAnt, // 15: FireAnt
  WaterBug, // 16: WaterBug
  Tree, // 17: Tree (flight level)
  DragonFly, // 18: Dragonfly
  CatTail, // 19: Cat Tail
  DuckWeed, // 20: Duck Weed
  LilyFlower, // 21: Lily Flower
  LilyPad, // 22: Lily Pad
  PondGrass, // 23: Pond Grass
  Reed, // 24: Reed
  Enemy_PondFish, // 25: Pond Fish Enemy
  HoneycombPlatform, // 26: Honeycomb platform
  HoneyPatch, // 27: Honey Patch
  Firecracker, // 28: Firecracker
  Detonator, // 29: Detonator
  HiveDoor, // 30: Hive Door
  Enemy_Mosquito, // 31: Mosquito Enemy
  Checkpoint, // 32: Checkpoint
  LawnDoor, // 33: Lawn Door
  Dock, // 34: Dock
  Foot, // 35: Foot
  Enemy_Spider, // 36: ENEMY: SPIDER
  Enemy_Caterpiller, // 37: ENEMY: CATERPILLER
  FireFly, // 38: Firefly
  ExitLog, // 39: Exit Log
  RootSwing, // 40: Root swing
  Thorn, // 41: Thorn Bush
  FireFlyTargetLocation, // 42: FireFly Target Location
  FireWall, // 43: Fire Wall
  WaterValve, // 44: Water Valve
  HoneyTube, // 45: Honey Tube
  Enemy_Larva, // 46: ENEMY: LARVA
  Enemy_FlyingBee, // 47: ENEMY: FLYING BEE
  Enemy_WorkerBee, // 48: ENEMY: WORKER BEE
  Enemy_QueenBee, // 49: ENEMY: QUEEN BEE
  RockLedge, // 50: Rock Ledge
  Stump, // 51: Stump
  RollingBoulder, // 52: Rolling Boulder
  Enemy_Roach, // 53: ENEMY: ROACH
  Enemy_Skippy, // 54: ENEMY: SKIPPY
  SlimePatch, // 55: Slime Patch
  LavaPatch, // 56: Lava Patch
  BentAntPipe, // 57: Bent Ant Pipe
  HorizAntPipe, // 58: Horiz Ant Pipe
  Enemy_KingAnt, // 59: ENEMY: KING ANT
  Faucet, // 60: Water Faucet
  WoodPost, // 61: Wooden Post
  FloorSpike, // 62: Floor Spike
  KingWaterPipe, // 63: King Water Pipe
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "My Start Coords",
  [ItemType.LadyBugBonus]: "LadyBug Bonus",
  [ItemType.Nut]: "Nut",
  [ItemType.Enemy_BoxerFly]: "ENEMY: BOXERFLY",
  [ItemType.Rock]: "Rock",
  [ItemType.Clover]: "Clover",
  [ItemType.Grass]: "Grass",
  [ItemType.Weed]: "Weed",
  [ItemType.SlugEnemy]: "Slug enemy",
  [ItemType.Enemy_Ant]: "Ant",
  [ItemType.SunFlower]: "Sunflower",
  [ItemType.Cosmo]: "Cosmo",
  [ItemType.Poppy]: "Poppy",
  [ItemType.WallEnd]: "Wall End",
  [ItemType.WaterPatch]: "Water Patch",
  [ItemType.Enemy_FireAnt]: "FireAnt",
  [ItemType.WaterBug]: "WaterBug",
  [ItemType.Tree]: "Tree (flight level)",
  [ItemType.DragonFly]: "Dragonfly",
  [ItemType.CatTail]: "Cat Tail",
  [ItemType.DuckWeed]: "Duck Weed",
  [ItemType.LilyFlower]: "Lily Flower",
  [ItemType.LilyPad]: "Lily Pad",
  [ItemType.PondGrass]: "Pond Grass",
  [ItemType.Reed]: "Reed",
  [ItemType.Enemy_PondFish]: "Pond Fish Enemy",
  [ItemType.HoneycombPlatform]: "Honeycomb platform",
  [ItemType.HoneyPatch]: "Honey Patch",
  [ItemType.Firecracker]: "Firecracker",
  [ItemType.Detonator]: "Detonator",
  [ItemType.HiveDoor]: "Hive Door",
  [ItemType.Enemy_Mosquito]: "Mosquito Enemy",
  [ItemType.Checkpoint]: "Checkpoint",
  [ItemType.LawnDoor]: "Lawn Door",
  [ItemType.Dock]: "Dock",
  [ItemType.Foot]: "Foot",
  [ItemType.Enemy_Spider]: "ENEMY: SPIDER",
  [ItemType.Enemy_Caterpiller]: "ENEMY: CATERPILLER",
  [ItemType.FireFly]: "Firefly",
  [ItemType.ExitLog]: "Exit Log",
  [ItemType.RootSwing]: "Root swing",
  [ItemType.Thorn]: "Thorn Bush",
  [ItemType.FireFlyTargetLocation]: "FireFly Target Location",
  [ItemType.FireWall]: "Fire Wall",
  [ItemType.WaterValve]: "Water Valve",
  [ItemType.HoneyTube]: "Honey Tube",
  [ItemType.Enemy_Larva]: "ENEMY: LARVA",
  [ItemType.Enemy_FlyingBee]: "ENEMY: FLYING BEE",
  [ItemType.Enemy_WorkerBee]: "ENEMY: WORKER BEE",
  [ItemType.Enemy_QueenBee]: "ENEMY: QUEEN BEE",
  [ItemType.RockLedge]: "Rock Ledge",
  [ItemType.Stump]: "Stump",
  [ItemType.RollingBoulder]: "Rolling Boulder",
  [ItemType.Enemy_Roach]: "ENEMY: ROACH",
  [ItemType.Enemy_Skippy]: "ENEMY: SKIPPY",
  [ItemType.SlimePatch]: "Slime Patch",
  [ItemType.LavaPatch]: "Lava Patch",
  [ItemType.BentAntPipe]: "Bent Ant Pipe",
  [ItemType.HorizAntPipe]: "Horiz Ant Pipe",
  [ItemType.Enemy_KingAnt]: "ENEMY: KING ANT",
  [ItemType.Faucet]: "Water Faucet",
  [ItemType.WoodPost]: "Wooden Post",
  [ItemType.FloorSpike]: "Floor Spike",
  [ItemType.KingWaterPipe]: "King Water Pipe",
};

type BugdomItemParamsSource = ItemParamsSource;
export type BugdomItemParams = ItemParams;

const bugdomItemTypeParamsSource: Record<ItemType, BugdomItemParamsSource> = {
  [ItemType.StartCoords]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Starting aim/rotation (0-7, where each unit = 45°)",
      min: 0,
      max: 7,
      codeSample: {
        code: "gMyStartAim = itemPtr[i].parm[0];\t\t\t\t\t\t\t\t// get aim 0..7",
        fileName: "src/Terrain/Terrain2.c",
        lineNumber: 213,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LadyBugBonus]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Nut]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "Nut contents - what's inside when broken (0=BallTime, 1=Key, 2=Money, 3=Health, 4=FreeLife, 5=Buddy, 6=GreenClover, 7=GoldClover, 8=BlueClover, 9=Shield, 10=Tick)",
      options: {
        0: "Ball time",
        1: "Key",
        2: "Money",
        3: "Health",
        4: "Free life",
        5: "Buddy",
        6: "Green clover",
        7: "Gold clover",
        8: "Blue clover",
        9: "Shield",
        10: "Tick",
      },
      codeSample: {
        code: "contents = itemPtr->parm[0]; // get contents type from enum",
        fileName: "src/Items/Triggers.c",
        lineNumber: 235,
      },
    },
    p1: {
      type: "Integer",
      description:
        "Content-specific parameter - for keys: specifies which key ID (0-3), for other content types: unused",
      codeSample: {
        code: "newObj->NutParm1 = itemPtr->parm[1];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 278,
      },
    },
    p2: {
      type: "Integer",
      description:
        "Detonator ID - for hive levels, specifies which detonator can blow up this nut",
      min: 0,
      max: 254,
      codeSample: {
        code: "id = itemPtr->parm[2];\t\t\t\t\t// get detonator id",
        fileName: "src/Items/Triggers.c",
        lineNumber: 236,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Regenerate nut - nut will respawn after being broken (except on Beach level)",
          codeSample: {
            code: "newObj->RegenerateNut = itemPtr->parm[3] & 1; // see if regenerate this",
            fileName: "src/Items/Triggers.c",
            lineNumber: 276,
          },
        },
        {
          index: 1,
          description:
            "Can blow up - nut can be detonated by explosives (for hive levels)",
          codeSample: {
            code: "canBlow = itemPtr->parm[3] & (1<<1);\t// see if can blow",
            fileName: "src/Items/Triggers.c",
            lineNumber: 237,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_BoxerFly]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Rock]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "Rock variant (0 or 1); meaning depends on level (for example flat/normal or big/little)",
      codeSample: {
        code: "gNewObjectDefinition.type = NIGHT_MObjType_FlatRock + itemPtr->parm[0];\n// or LAWN2_MObjType_Rock1 + itemPtr->parm[0];\n// or FOREST_MObjType_FlatRock + itemPtr->parm[0];",
        fileName: "src/Items/Items2.c",
        lineNumber: 690,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Clover]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Clover type (0-1, different variants)",
      min: 0,
      max: 1,
      codeSample: {
        code: "n = itemPtr->parm[0];",
        fileName: "src/Items/Items.c",
        lineNumber: 161,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Grass]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "Grass variant (0-1); the active model file changes by level, but parm[0] selects the mesh within that level's grass set",
      min: 0,
      max: 1,
      codeSample: {
        code: "n = itemPtr->parm[0];",
        fileName: "src/Items/Items.c",
        lineNumber: 203,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Weed]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Weed model variant",
      codeSample: {
        code: "gNewObjectDefinition.type = LAWN2_MObjType_Weed + itemPtr->parm[0];",
        fileName: "src/Items/Items.c",
        lineNumber: 262,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlugEnemy]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Ant]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Ant type: 1=rock thrower; all other values use the normal spear ant",
      codeSample: {
        code: "rockThrower = itemPtr->parm[0] == 1;					// see if rock thrower",
        fileName: "src/Enemies/Enemy_Ant.c",
        lineNumber: 149,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Aggressive behavior",
          codeSample: {
            code: "newObj->Aggressive = itemPtr->parm[3] & 1; // see if aggressive",
            fileName: "src/Enemies/Enemy_Ant.c",
            lineNumber: 155,
          },
        },
      ],
    },
  },
  [ItemType.SunFlower]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Cosmo]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Poppy]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WallEnd]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WaterPatch]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Width in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "width = itemPtr->parm[0];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 339,
      },
    },
    p1: {
      type: "Integer",
      description: "Depth in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "depth = itemPtr->parm[1];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 340,
      },
    },
    p2: {
      type: "Integer",
      description:
        "Y offset (×4 world units) or Y table index when p3 bit 2 is set",
      codeSample: {
        code: "yOff = itemPtr->parm[2];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 328,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Tesselate flag",
          codeSample: {
            code: "tesselateFlag = itemPtr->parm[3] & 1; // get tesselate flag",
            fileName: "src/Items/Liquids.c",
              lineNumber: 284,
          },
        },
        {
          index: 1,
          description: "Put underground flag (Anthill level)",
          codeSample: {
            code: "putUnderGround = itemPtr->parm[3] & (1<<1); // get underground flag",
            fileName: "src/Items/Liquids.c",
              lineNumber: 285,
          },
        },
        {
          index: 2,
          description:
            "Use indexed Y mode (p2 is table index instead of offset)",
          codeSample: {
            code: "if (itemPtr->parm[3] & (1<<2))",
            fileName: "src/Items/Liquids.c",
            lineNumber: 319,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_FireAnt]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add flag (ignore other conditions)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1)) // see if always add",
            fileName: "src/Enemies/Enemy_FireAnt.c",
            lineNumber: 96,
          },
        },
      ],
    },
  },
  [ItemType.WaterBug]: {
    flags: "ITEM_FLAGS_USER1: Water Bug has been paid for",
    p0: {
      type: "Rotation",
      description: "Initial aim (0-15, counter-clockwise).",
      divisions: 16,
      multiplier: "PI2/16",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/16.0);",
        fileName: "src/Ride/WaterBug.c",
        lineNumber: 82,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Tree]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DragonFly]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Initial aim (0-15).",
      divisions: 16,
      multiplier: "PI2/16",
      codeSample: {
        code: "gNewObjectDefinition.rot = itemPtr->parm[0] * (PI2/16);",
        fileName: "src/Ride/DragonFly.c",
        lineNumber: 95,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CatTail]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DuckWeed]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LilyFlower]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LilyPad]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PondGrass]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Pond grass variant (0-2)",
      min: 0,
      max: 2,
      codeSample: {
        code: "if (itemPtr->parm[0] > 2)",
        fileName: "src/Items/Items.c",
        lineNumber: 956,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Reed]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Reed variant (0-1)",
      min: 0,
      max: 1,
      codeSample: {
        code: "if (itemPtr->parm[0] > 1)",
        fileName: "src/Items/Items.c",
        lineNumber: 994,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_PondFish]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HoneycombPlatform]: {
    flags: "Unknown",
    p0: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Is metal platform (vs brick)",
          codeSample: {
            code: "Boolean\t\t\tisMetal = itemPtr->parm[0] & 1;",
            fileName: "src/Items/Triggers.c",
            lineNumber: 443,
          },
        },
      ],
    },
    p1: {
      type: "Integer",
      description: "Height level (0 = default height of 11)",
      codeSample: {
        code: "if (itemPtr->parm[1] == 0)\n\th = 11;\nelse\n\th = itemPtr->parm[1];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 451,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Resurface after falling",
          codeSample: {
            code: "newObj->ResurfacePlatform = itemPtr->parm[3] & 1;",
            fileName: "src/Items/Triggers.c",
            lineNumber: 483,
          },
        },
        {
          index: 1,
          description: "Is small platform",
          codeSample: {
            code: "Boolean\t\t\tisSmall = itemPtr->parm[3] & (1<<1);",
            fileName: "src/Items/Triggers.c",
            lineNumber: 444,
          },
        },
      ],
    },
  },
  [ItemType.HoneyPatch]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Width in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "width = itemPtr->parm[0];\t\t\t\t\t\t\t\t// get width & depth of water patch",
        fileName: "src/Items/Liquids.c",
        lineNumber: 839,
      },
    },
    p1: {
      type: "Integer",
      description: "Depth in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "depth = itemPtr->parm[1];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 840,
      },
    },
    p2: {
      type: "Integer",
      description:
        "Y offset (×10 world units) or Y table index when p3 bit 0 is set",
      codeSample: {
        code: "yOff = itemPtr->parm[2];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 832,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Use indexed Y mode (p2 is table index instead of offset)",
          codeSample: {
            code: "if (itemPtr->parm[3]&1)",
            fileName: "src/Items/Liquids.c",
            lineNumber: 825,
          },
        },
      ],
    },
  },
  [ItemType.Firecracker]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "On Hive, detonator ID; on Night, 0=cherry bomb or 1=firecracker.",
      codeSample: {
        code: "id = itemPtr->parm[0];							// get ID #",
        fileName: "src/Items/Items2.c",
        lineNumber: 80,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Detonator]: {
    flags: "ITEM_FLAGS_USER1: Plunger has been detonated",
    p0: {
      type: "Integer",
      description: "Detonator ID used by linked nuts and hive doors.",
      min: 0,
      max: 254,
      codeSample: {
        code: "boxObj->DetonatorID = itemPtr->parm[0];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 641,
      },
    },
    p1: {
      type: "TypeSelector",
      description:
        "Detonator color (0=green, 1=orange, 2=purple, 3=red, 4=teal).",
      options: {
        0: "Green",
        1: "Orange",
        2: "Purple",
        3: "Red",
        4: "Teal",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = HIVE_MObjType_DetonatorGreen + itemPtr->parm[1];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 626,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HiveDoor]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Detonator ID that opens this hive door.",
      min: 0,
      max: 254,
      codeSample: {
        code: "id = itemPtr->parm[0];",
        fileName: "src/Items/Items2.c",
        lineNumber: 280,
      },
    },
    p1: {
      type: "Rotation",
      description: "Door orientation (0-3, where each unit = 90°).",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "rot = itemPtr->parm[1];",
        fileName: "src/Items/Items2.c",
        lineNumber: 271,
      },
    },
    p2: {
      type: "TypeSelector",
      description: "Door color (0=green, 1=orange, 2=purple, 3=red, 4=teal).",
      options: {
        0: "Green",
        1: "Orange",
        2: "Purple",
        3: "Red",
        4: "Teal",
      },
      codeSample: {
        code: "color = itemPtr->parm[2];",
        fileName: "src/Items/Items2.c",
        lineNumber: 272,
      },
    },
    p3: "Unused",
  },
  [ItemType.Enemy_Mosquito]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Checkpoint]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Checkpoint number",
      codeSample: {
        code: "int		checkpointNum = itemPtr->parm[0];",
        fileName: "src/Items/Triggers2.c",
        lineNumber: 69,
      },
    },
    p1: {
      type: "Rotation",
      description:
        "Player rotation when respawning (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "droplet->PlayerRot = (float)itemPtr->parm[1] * (PI2/4);",
        fileName: "src/Items/Triggers2.c",
        lineNumber: 129,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LawnDoor]: {
    flags: "ITEM_FLAGS_USER1: Door is open",
    p0: {
      type: "Integer",
      description: "Key ID / door color index.",
      codeSample: {
        code: "keyID = itemPtr->parm[0];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 763,
      },
    },
    p1: {
      type: "Rotation",
      description: "Door orientation (0-3, where each unit = 90°).",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "aim = itemPtr->parm[1];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 764,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Dock]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Dock rotation in quarter turns",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = itemPtr->parm[0]*(PI/2);",
        fileName: "src/Items/Items2.c",
        lineNumber: 469,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Foot]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Spider]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Caterpiller]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FireFly]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Target ID number (which FireFly target location to fly to)",
      codeSample: {
        code: "newObj->FireFlyTargetID = itemPtr->parm[0]; // get target ID #",
        fileName: "src/Enemies/Enemy_FireFly.c",
        lineNumber: 129,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ExitLog]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "Byte		rot = itemPtr->parm[0];",
        fileName: "src/Items/Triggers2.c",
        lineNumber: 245,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RootSwing]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Root orientation in 45° steps; 8 is a valid full-turn alias for 0.",
      min: 0,
      max: 8,
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0);",
        fileName: "src/Items/Items2.c",
        lineNumber: 552,
      },
    },
    p1: {
      type: "Integer",
      description: "Animation sync index.",
      min: 0,
      max: 3,
      codeSample: {
        code: "newObj->RootSync = itemPtr->parm[1];",
        fileName: "src/Items/Items2.c",
        lineNumber: 578,
      },
    },
    p2: {
      type: "Integer",
      description: "Additional scale factor; final scale is 1.4 + p2*0.3.",
      codeSample: {
        code: "float\tscaleFactor = itemPtr->parm[2];",
        fileName: "src/Items/Items2.c",
        lineNumber: 536,
      },
    },
    p3: "Unused",
  },
  [ItemType.Thorn]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Thorn model variant",
      options: { 0: "Thorn 1", 1: "Thorn 2" },
      codeSample: {
        code: "gNewObjectDefinition.type = FOREST_MObjType_Thorn1 + itemPtr->parm[0];",
        fileName: "src/Items/Traps.c",
        lineNumber: 538,
      },
    },
    p1: {
      type: "Rotation",
      description: "Thorn rotation in quarter turns when random rotation is disabled",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "rot = itemPtr->parm[1];",
        fileName: "src/Items/Traps.c",
        lineNumber: 534,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Use a random rotation",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)",
            fileName: "src/Items/Traps.c",
            lineNumber: 531,
          },
        },
      ],
    },
  },
  [ItemType.FireFlyTargetLocation]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Firefly target ID; fireflies with this ID home to this target",
      codeSample: {
        code: "if (itemPtr[i].parm[0] == id) // see if ID's match",
        fileName: "src/Enemies/Enemy_FireFly.c",
        lineNumber: 560,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FireWall]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Linked valve ID.",
      min: 0,
      max: 254,
      codeSample: {
        code: "newObj->ValveID = itemPtr->parm[0];",
        fileName: "src/Items/Traps.c",
        lineNumber: 767,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Axis/orientation selector (0=-, 1=\\\\, 2=|).",
      options: { 0: "Horizontal", 1: "Diagonal", 2: "Vertical" },
      codeSample: {
        code: "r = itemPtr->parm[1];",
        fileName: "src/Items/Traps.c",
        lineNumber: 747,
      },
    },
    p2: {
      type: "Integer",
      description: "Width in tiles (0 uses the source default width).",
      codeSample: {
        code: "l = itemPtr->parm[2];",
        fileName: "src/Items/Traps.c",
        lineNumber: 743,
      },
    },
    p3: "Unused",
  },
  [ItemType.WaterValve]: {
    flags: "ITEM_FLAGS_USER1: Valve is open",
    p0: {
      type: "Integer",
      description: "Valve identifier used by linked water objects",
      min: 0,
      max: 254,
      codeSample: {
        code: "newObj->ValveID = itemPtr->parm[0];",
        fileName: "src/Items/Triggers.c",
        lineNumber: 1355,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HoneyTube]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "Tube type (0=bent, 1=remapped to straight, 2=straight, 3=taper).",
      options: {
        0: "Bent",
        1: "Straight (legacy alias)",
        2: "Straight",
        3: "Taper",
      },
      codeSample: {
        code: "n = itemPtr->parm[0];",
        fileName: "src/Items/Items2.c",
        lineNumber: 774,
      },
    },
    p1: {
      type: "Rotation",
      description: "Tube orientation (0-3, where each unit = 90°).",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "itemPtr->parm[1]",
        fileName: "src/Items/Items2.c",
        lineNumber: 792,
      },
    },
    p2: {
      type: "Integer",
      description: "Tube size factor; final scale is 3 * (1 + p2*0.5).",
      codeSample: {
        code: "s = ((float)itemPtr->parm[2] * .5f) + 1.0f;",
        fileName: "src/Items/Items2.c",
        lineNumber: 781,
      },
    },
    p3: "Unused",
  },
  [ItemType.Enemy_Larva]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_FlyingBee]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "Height offset (0=default 600 units, other values = value × 100 units)",
      codeSample: {
        code: "if (itemPtr->parm[0] == 0)\n  newObj->Coord.y += 600.0f; // raise off ground\nelse\n  newObj->Coord.y += (float)itemPtr->parm[0] * 100.0f;",
        fileName: "src/Enemies/Enemy_Bee_Flying.c",
        lineNumber: 117,
      },
    },
    p1: {
      type: "Integer",
      description: "Detonator ID (for hive levels with keyed enemies)",
      min: 0,
      max: 254,
      codeSample: {
        code: "if (!gDetonatorBlown[itemPtr->parm[1]])						// see if detonator has been triggered",
        fileName: "src/Enemies/Enemy_Bee_Flying.c",
        lineNumber: 99,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Keyed to detonator (for hive levels)",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)										// see if we care",
            fileName: "src/Enemies/Enemy_Bee_Flying.c",
            lineNumber: 97,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_WorkerBee]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Detonator ID (for hive levels with keyed enemies)",
      min: 0,
      max: 254,
      codeSample: {
        code: "if (!gDetonatorBlown[itemPtr->parm[0]])									// see if detonator has been triggered",
        fileName: "src/Enemies/Enemy_WorkerBee.c",
        lineNumber: 105,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Keyed to detonator",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)										// see if we care",
            fileName: "src/Enemies/Enemy_WorkerBee.c",
            lineNumber: 103,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_QueenBee]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Queen bee base number (queen is at base #0)",
      codeSample: {
        code: "if (itemPtr->parm[0] != 0)			// queen is at base #0",
        fileName: "src/Enemies/Enemy_QueenBee.c",
        lineNumber: 114,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RockLedge]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Stump]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RollingBoulder]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Roach]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add flag (ignore other conditions)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1)) // see if always add",
            fileName: "src/Enemies/Enemy_Roach.c",
            lineNumber: 90,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_Skippy]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlimePatch]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Width in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "width = itemPtr->parm[0];								// get width & depth of water patch",
        fileName: "src/Items/Liquids.c",
        lineNumber: 839,
      },
    },
    p1: {
      type: "Integer",
      description: "Depth in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "depth = itemPtr->parm[1];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 840,
      },
    },
    p2: {
      type: "Integer",
      description:
        "Y offset (×10 world units) or Y table index when p3 bit 0 is set",
      codeSample: {
        code: "yOff = itemPtr->parm[2];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 832,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Use indexed Y mode (p2 is table index instead of offset)",
          codeSample: {
            code: "if (itemPtr->parm[3]&1)",
            fileName: "src/Items/Liquids.c",
            lineNumber: 825,
          },
        },
      ],
    },
  },
  [ItemType.LavaPatch]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Width in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "width = itemPtr->parm[0];								// get width & depth of water patch",
        fileName: "src/Items/Liquids.c",
        lineNumber: 839,
      },
    },
    p1: {
      type: "Integer",
      description: "Depth in tiles (0 = default of 4 tiles)",
      codeSample: {
        code: "depth = itemPtr->parm[1];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 840,
      },
    },
    p2: {
      type: "Integer",
      description:
        "Y offset (×10 world units) or Y table index when p3 bit 0 is set",
      codeSample: {
        code: "yOff = itemPtr->parm[2];",
        fileName: "src/Items/Liquids.c",
        lineNumber: 832,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Use indexed Y mode (p2 is table index instead of offset)",
          codeSample: {
            code: "if (itemPtr->parm[3]&1)",
            fileName: "src/Items/Liquids.c",
            lineNumber: 825,
          },
        },
      ],
    },
  },
  [ItemType.BentAntPipe]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Pipe rotation (counter-clockwise quarter turns).",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "src/Items/Items.c",
        lineNumber: 1052,
      },
    },
    p1: {
      type: "Integer",
      description: "Linked valve ID for spew logic.",
      min: 0,
      max: 254,
      codeSample: {
        code: "newObj->ValveID = itemPtr->parm[1];",
        fileName: "src/Items/Items.c",
        lineNumber: 1069,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Spew only when the linked valve is open.",
          codeSample: {
            code: "newObj->ValvePipe = itemPtr->parm[3] & 1;",
            fileName: "src/Items/Items.c",
              lineNumber: 1070,
          },
        },
        {
          index: 1,
          description: "Always spew water.",
          codeSample: {
            code: "newObj->SpewWater = itemPtr->parm[3] & (1<<1);",
            fileName: "src/Items/Items.c",
            lineNumber: 1071,
          },
        },
      ],
    },
  },
  [ItemType.HorizAntPipe]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Pipe rotation (counter-clockwise quarter turns).",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "src/Items/Items.c",
        lineNumber: 1111,
      },
    },
    p1: {
      type: "Integer",
      description: "Height step; raises the pipe by p1*10 units.",
      codeSample: {
        code: "gNewObjectDefinition.coord.y = GetTerrainHeightAtCoord(x,z,FLOOR) + ((float)itemPtr->parm[1] * 10.0f);",
        fileName: "src/Items/Items.c",
        lineNumber: 1106,
      },
    },
    p2: {
      type: "Integer",
      description: "Linked valve ID for spew logic.",
      min: 0,
      max: 254,
      codeSample: {
        code: "newObj->ValveID = itemPtr->parm[2];",
        fileName: "src/Items/Items.c",
        lineNumber: 1133,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Spew only when the linked valve is open.",
          codeSample: {
            code: "newObj->ValvePipe = itemPtr->parm[3] & 1;",
            fileName: "src/Items/Items.c",
            lineNumber: 1134,
          },
        },
        {
          index: 1,
          description: "Always spew water.",
          codeSample: {
            code: "newObj->SpewWater = itemPtr->parm[3] & (1<<1);",
            fileName: "src/Items/Items.c",
            lineNumber: 1135,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_KingAnt]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Integer",
      description:
        "King Ant type flag (if any bits set, this isn't the real King)",
      codeSample: {
        code: "if (itemPtr->parm[3])			// if any bits set then this isnt the real Queen",
        fileName: "src/Enemies/Enemy_KingAnt.c",
        lineNumber: 106,
      },
    },
  },
  [ItemType.Faucet]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Faucet rotation in quarter turns",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = itemPtr->parm[0]*(PI/2);",
        fileName: "src/Items/Items2.c",
        lineNumber: 1012,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WoodPost]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FloorSpike]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.KingWaterPipe]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Pipe ID number",
      codeSample: {
        code: "newObj->PipeID = itemPtr->parm[0]; // get pipe ID#",
        fileName: "src/Items/Triggers2.c",
        lineNumber: 477,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

export const bugdomItemTypeParams = defineItemParams(
  "bugdom",
  bugdomItemTypeParamsSource,
);

export function getBugdomItemParamForLevel(
  itemType: number,
  paramKey: ItemParameterKey,
  levelNum: number | undefined,
  params?: ItemParameterValues,
): ParamDescriptionSource | undefined {
  if (itemType === ItemType.Rock && paramKey === "p0") {
    if (
      levelNum === BugdomLevelType.Training ||
      levelNum === BugdomLevelType.Lawn
    ) {
      return {
        type: "TypeSelector",
        description: "Lawn rock variant",
        options: { 0: "Big rock A", 1: "Little rock" },
        codeSample: {
          code: "// LAWN: 0 = big rock A; 1 = little rock",
          fileName: "src/Items/Items2.c",
          lineNumber: 668,
        },
      };
    }

    if (
      levelNum === BugdomLevelType.NightAttack ||
      levelNum === BugdomLevelType.Forest ||
      levelNum === BugdomLevelType.HiveAttack
    ) {
      return {
        type: "TypeSelector",
        description: "Night/forest rock variant",
        options: { 0: "Flat rock", 1: "Normal rock" },
        codeSample: {
          code: "// NIGHT & FOREST: 0 = flat; 1 = normal",
          fileName: "src/Items/Items2.c",
          lineNumber: 672,
        },
      };
    }

    return undefined;
  }

  if (itemType === ItemType.Firecracker && paramKey === "p0") {
    if (
      levelNum === BugdomLevelType.BeeHive ||
      levelNum === BugdomLevelType.QueenBee
    ) {
      return {
        type: "Integer",
        description: "Detonator ID (indexes the 255-entry detonator state table)",
        min: 0,
        max: 254,
        codeSample: {
          code: "id = itemPtr->parm[0];\nif (gDetonatorBlown[id])",
          fileName: "src/Items/Items2.c",
          lineNumber: 80,
        },
      };
    }

    if (levelNum === BugdomLevelType.NightAttack) {
      return {
        type: "TypeSelector",
        description: "Night firecracker kind",
        options: { 0: "Cherry bomb", 1: "Firecracker" },
        codeSample: {
          code: "gNewObjectDefinition.type = NIGHT_MObjType_CherryBomb + itemPtr->parm[0];",
          fileName: "src/Items/Items2.c",
          lineNumber: 97,
        },
        additionalCodeSamples: [
          {
            code: "if (itemPtr->parm[0] == 0)\n    // cherry bomb\nelse\n    // firecracker",
            fileName: "src/Items/Items2.c",
            lineNumber: 121,
          },
        ],
      };
    }

    return undefined;
  }

  if (paramKey === "p2" && params) {
    const isWaterPatch = itemType === ItemType.WaterPatch;
    const isOtherLiquid =
      itemType === ItemType.HoneyPatch ||
      itemType === ItemType.SlimePatch ||
      itemType === ItemType.LavaPatch;

    if (isWaterPatch && levelNum === BugdomLevelType.Pond) return "Unused";

    if (isWaterPatch && (params.p3 & 2) !== 0) {
      return {
        type: "Integer",
        description: "Underground water-table and valve ID index (0-7)",
        min: 0,
        max: 7,
        codeSample: {
          code: "y = yTable2[itemPtr->parm[2]];\nid = itemPtr->parm[2];",
          fileName: "src/Items/Liquids.c",
          lineNumber: 306,
        },
      };
    }

    const usesIndexedY = isWaterPatch
      ? (params.p3 & 4) !== 0
      : isOtherLiquid && (params.p3 & 1) !== 0;

    if ((isWaterPatch || isOtherLiquid) && usesIndexedY) {
      return {
        type: "Integer",
        description: "Indexed liquid height-table entry (0-5)",
        min: 0,
        max: 5,
        codeSample: {
          code: isWaterPatch
            ? "y = yTable[itemPtr->parm[2]];"
            : "GAME_ASSERT(itemPtr->parm[2] < 6);\ny = gLiquidYTable[kind][itemPtr->parm[2]];",
          fileName: "src/Items/Liquids.c",
          lineNumber: isWaterPatch ? 321 : 827,
        },
      };
    }

    if ((isWaterPatch || isOtherLiquid) && levelNum !== BugdomLevelType.Pond) {
      return {
        type: "Integer",
        description: isWaterPatch
          ? "Water height offset in 4-unit steps; 0 uses a 3-unit offset"
          : "Liquid height offset in 10-unit steps; 0 uses a 40-unit offset",
        min: 0,
        max: 255,
        codeSample: {
          code: isWaterPatch
            ? "yOff = itemPtr->parm[2];\nyOff *= 4.0f;\nif (yOff == 0.0f) yOff = 3.0f;"
            : "yOff = itemPtr->parm[2];\nyOff *= 10.0f;\nif (yOff == 0.0f) yOff = 40.0f;",
          fileName: "src/Items/Liquids.c",
          lineNumber: isWaterPatch ? 328 : 832,
        },
      };
    }
  }

  return undefined;
}

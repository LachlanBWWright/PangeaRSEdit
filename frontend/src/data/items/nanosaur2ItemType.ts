import { defineItemParams } from "./itemParams";
import type { ItemParamsSource, ParamDescriptionSource } from "./itemParams";

export enum ItemType {
  StartCoords, // My Start Coords
  BirchTree,
  PineTree,
  Egg,
  EggWormhole,
  TowerTurret,
  WeaponPOW,
  SmallTree,
  FallenTree,
  TreeStump,
  Grass,
  Fern,
  BerryBush,
  CatTail,
  Rock,
  Enemy_Raptor,
  DustDevil, // 16
  AirMine, // 17: air mine
  ForestDoor,
  ForestDoorKey,
  Electrode,
  HealthPOW,
  FuelPOW,
  RiverRock,
  GasMound,
  BentPineTree,
  Enemy_Brach, // 26:
  DesertTree, // 27
  DesertBush,
  Cactus,
  Crystal,
  PalmTree,
  LaserOrb, // 32
  ShieldPOW,
  Smoker,
  Flame,
  PalmBush, // 36: palm bush
  BurntDesertTree,
  HydraTree,
  OddTree,
  GeckoPlant,
  SproutPlant,
  Ivy,
  Asteroid,
  SwampFallenTree,
  SwampStump,
  Hole, // 46: hole worms
  FreeLifePOW,
  RamphorEnemy, // 48: Ramphor enemy
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "My Start Coords",
  [ItemType.BirchTree]: "Birch Tree",
  [ItemType.PineTree]: "Pine Tree",
  [ItemType.Egg]: "Egg",
  [ItemType.EggWormhole]: "Egg Wormhole",
  [ItemType.TowerTurret]: "Tower Turret",
  [ItemType.WeaponPOW]: "Weapon POW",
  [ItemType.SmallTree]: "Small Tree",
  [ItemType.FallenTree]: "Fallen Tree",
  [ItemType.TreeStump]: "Tree Stump",
  [ItemType.Grass]: "Grass",
  [ItemType.Fern]: "Fern",
  [ItemType.BerryBush]: "Berry Bush",
  [ItemType.CatTail]: "Cat Tail",
  [ItemType.Rock]: "Rock",
  [ItemType.Enemy_Raptor]: "Raptor Enemy",
  [ItemType.DustDevil]: "Dust Devil",
  [ItemType.AirMine]: "Air Mine",
  [ItemType.ForestDoor]: "Forest Door",
  [ItemType.ForestDoorKey]: "Forest Door Key",
  [ItemType.Electrode]: "Electrode",
  [ItemType.HealthPOW]: "Health POW",
  [ItemType.FuelPOW]: "Fuel POW",
  [ItemType.RiverRock]: "River Rock",
  [ItemType.GasMound]: "Gas Mound",
  [ItemType.BentPineTree]: "Bent Pine Tree",
  [ItemType.Enemy_Brach]: "Brach Enemy",
  [ItemType.DesertTree]: "Desert Tree",
  [ItemType.DesertBush]: "Desert Bush",
  [ItemType.Cactus]: "Cactus",
  [ItemType.Crystal]: "Crystal",
  [ItemType.PalmTree]: "Palm Tree",
  [ItemType.LaserOrb]: "Laser Orb",
  [ItemType.ShieldPOW]: "Shield POW",
  [ItemType.Smoker]: "Smoker",
  [ItemType.Flame]: "Flame",
  [ItemType.PalmBush]: "Palm Bush",
  [ItemType.BurntDesertTree]: "Burnt Desert Tree",
  [ItemType.HydraTree]: "Hydra Tree",
  [ItemType.OddTree]: "Odd Tree",
  [ItemType.GeckoPlant]: "Gecko Plant",
  [ItemType.SproutPlant]: "Sprout Plant",
  [ItemType.Ivy]: "Ivy",
  [ItemType.Asteroid]: "Asteroid",
  [ItemType.SwampFallenTree]: "Swamp Fallen Tree",
  [ItemType.SwampStump]: "Swamp Stump",
  [ItemType.Hole]: "Hole",
  [ItemType.FreeLifePOW]: "Free Life POW",
  [ItemType.RamphorEnemy]: "Ramphor Enemy",
};

const forestDoorKeyOptions: Record<number, string> = {
  0: "Key 0",
  1: "Key 1",
  2: "Key 2",
  3: "Key 3",
  4: "Key 4",
  5: "Key 5",
  6: "Key 6",
  7: "Key 7",
  8: "Key 8",
  9: "Key 9",
  10: "Key 10",
  11: "Key 11",
  12: "Key 12",
  13: "Key 13",
  14: "Key 14",
  15: "Key 15",
  16: "Key 16",
  17: "Key 17",
  18: "Key 18",
  19: "Key 19",
  20: "Key 20",
  21: "Key 21",
  22: "Key 22",
  23: "Key 23",
  24: "Key 24",
  25: "Key 25",
  26: "Key 26",
  27: "Key 27",
  28: "Key 28",
  29: "Key 29",
  30: "Key 30",
  31: "Key 31",
  32: "Key 32",
  33: "Key 33",
  34: "Key 34",
  35: "Key 35",
  36: "Key 36",
  37: "Key 37",
  38: "Key 38",
  39: "Key 39",
  40: "Key 40",
  41: "Key 41",
  42: "Key 42",
  43: "Key 43",
  44: "Key 44",
  45: "Key 45",
  46: "Key 46",
  47: "Key 47",
  48: "Key 48",
  49: "Key 49",
  50: "Key 50",
  51: "Key 51",
  52: "Key 52",
  53: "Key 53",
  54: "Key 54",
  55: "Key 55",
  56: "Key 56",
  57: "Key 57",
  58: "Key 58",
  59: "Key 59",
  60: "Key 60",
  61: "Key 61",
  62: "Key 62",
  63: "Key 63",
};

// Parameter descriptions for each item type
type Nanosaur2ItemTypeParamsSource = Record<ItemType, ItemParamsSource> &
  Record<number, ItemParamsSource>;

const nanosaur2ItemTypeParamsSource: Nanosaur2ItemTypeParamsSource = {
  [ItemType.StartCoords]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Player slot for this start position (default: Player 1)",
      options: { 0: "Player 1", 1: "Player 2", 2: "Player 3", 3: "Player 4" },
      codeSample: {
        code: "p = itemPtr[i].parm[0];",
        fileName: "Source/Terrain/Terrain2.c",
        lineNumber: 231,
      },
    },
    p1: {
      type: "Rotation",
      description: "Starting rotation (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gPlayerInfo[p].startRotY = (float)itemPtr[i].parm[1] * (PI2/8.0f); // calc starting rotation aim",
        fileName: "Source/Terrain/Terrain2.c",
        lineNumber: 238,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BirchTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Birch tree model variant (default: high red)",
      options: {
        0: "High red",
        1: "High yellow",
        2: "Medium red",
        3: "Medium yellow",
        4: "Low red",
        5: "Low yellow",
        6: "Flat",
      },
      codeSample: {
        code: ".type = LEVEL1_ObjType_Tree_Birch_HighRed + itemPtr->parm[0],",
        fileName: "Source/Items/Trees.c",
        lineNumber: 51,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PineTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Pine tree model variant (default: high dead)",
      options: {
        0: "High dead",
        1: "High green",
        2: "Medium dead",
        3: "Medium green",
        4: "Low dead",
        5: "Low green",
        6: "Flat",
      },
      codeSample: {
        code: ".type = LEVEL1_ObjType_Tree_Pine_HighDead + itemPtr->parm[0],",
        fileName: "Source/Items/Trees.c",
        lineNumber: 93,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Egg]: {
    flags: "ITEM_FLAGS_USER1: Egg has been rescued",
    p0: {
      type: "TypeSelector",
      description: "Egg color (default: red)",
      options: { 0: "Red", 1: "Green", 2: "Blue", 3: "Yellow", 4: "Purple" },
      codeSample: {
        code: "short eggColor = itemPtr->parm[0];",
        fileName: "Source/Items/Eggs.c",
        lineNumber: 98,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.EggWormhole]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Wormhole rotation (default: 0°).",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: ".rot\t\t= (float)itemPtr->parm[0] * (PI2/8),",
        fileName: "Source/Items/Wormhole.c",
        lineNumber: 151,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Player slot for capture-the-flag mode (default: Player 1)",
      options: { 0: "Player 1", 1: "Player 2", 2: "Player 3", 3: "Player 4" },
      codeSample: {
        code: "newObj->PlayerNum = itemPtr->parm[1]; // remember this for capture the flag modes",
        fileName: "Source/Items/Wormhole.c",
        lineNumber: 158,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TowerTurret]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WeaponPOW]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Weapon powerup type (default: Blaster; Sonic Scream value is retained but native code skips it)",
      options: {
        0: "Blaster",
        1: "Cluster Shot",
        2: "Heatseeker",
        3: "Sonic Scream (native skips this pickup)",
        4: "Bomb",
      },
      codeSample: {
        code: "short weaponType = itemPtr->parm[0];",
        fileName: "Source/Items/POWs.c",
        lineNumber: 63,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SmallTree]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FallenTree]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Y rotation (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: ".rot = (float)itemPtr->parm[0] * (PI2/8),",
        fileName: "Source/Items/Trees.c",
        lineNumber: 142,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TreeStump]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Grass]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Grass model variant (available variants depend on level; default: first variant)",
      options: { 0: "First variant", 1: "Second variant", 2: "Third variant (swamp only)" },
      codeSample: {
        code: "def.type = LEVEL1_ObjType_Grass + itemPtr->parm[0];",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 62,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Fern]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Fern size variant (default: low)",
      options: { 0: "Low", 1: "High" },
      codeSample: {
        code: ".type = LEVEL1_ObjType_LowFern + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 127,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BerryBush]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Berry bush size (default: low)",
      options: { 0: "Low", 1: "High" },
      codeSample: {
        code: ".type = LEVEL1_ObjType_LowBerryBush + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 160,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CatTail]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Cattail size (default: small)",
      options: { 0: "Small", 1: "Large" },
      codeSample: {
        code: ".type = LEVEL1_ObjType_SmallCattail + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 198,
      },
    },
    p1: {
      type: "Rotation",
      description: "Y rotation when p3 random-rotation flag is clear (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: ".rot = (randomRot) ? (RandomFloat()*PI2) : ((float)itemPtr->parm[1] * (PI2/8.0f)),",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 200,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
        description: "Use random rotation instead of p1 (default: off).",
          codeSample: {
            code: "Boolean randomRot = (itemPtr->parm[3] & 1);",
            fileName: "Source/Items/Bushes.c",
            lineNumber: 193,
          },
        },
      ],
    },
  },
  [ItemType.Rock]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Rock model variant (level-specific; default: first variant)",
      options: {
        0: "Rock variant 1",
        1: "Rock variant 2",
        2: "Rock variant 3",
        3: "Rock variant 4",
        4: "Rock variant 5",
        5: "Rock variant 6",
      },
      codeSample: {
        code: ".type 		= base + itemPtr->parm[0],",
        fileName: "Source/Items/Items.c",
        lineNumber: 226,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Y rotation selector (0=random; 1-8 select 0° through 315°; default: random)",
      options: {
        0: "Random",
        1: "0°",
        2: "45°",
        3: "90°",
        4: "135°",
        5: "180°",
        6: "225°",
        7: "270°",
        8: "315°",
      },
      codeSample: {
        code: "long rot = itemPtr->parm[1];",
        fileName: "Source/Items/Items.c",
        lineNumber: 202,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Raptor]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [{
        index: 0,
        description: "Bypass the per-kind raptor cap (default: off; global enemy cap still applies)",
        codeSample: {
          code: "if (!(itemPtr->parm[3] & 1))",
          fileName: "Source/Enemies/Enemy_Raptor.c",
          lineNumber: 116,
        },
      }],
    },
  },
  [ItemType.DustDevil]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.AirMine]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "Chain-height selector: 0 and values 10-255 choose a random offset; values 1-9 map to height values 9-1 (default: 0)",
      min: 0,
      max: 255,
      defaultValue: 0,
      codeSample: {
        code: "long h = itemPtr->parm[0];",
        fileName: "Source/Items/Mines.c",
        lineNumber: 48,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ForestDoor]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Key ID shared with its key pickup (default: Key 0)",
      options: forestDoorKeyOptions,
      codeSample: {
        code: "Byte keyID = itemPtr->parm[0];",
        fileName: "Source/Items/ForestDoor.c",
        lineNumber: 60,
      },
    },
    p1: {
      type: "Rotation",
      description: "Door facing (default: 0°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[1] * (PI/2);",
        fileName: "Source/Items/ForestDoor.c",
        lineNumber: 61,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ForestDoorKey]: {
    flags: "ITEM_FLAGS_USER1: Forest door key has been destroyed",
    p0: {
      type: "TypeSelector",
      description: "Key ID shared with its door (default: Key 0)",
      options: forestDoorKeyOptions,
      codeSample: {
        code: "short keyID = itemPtr->parm[0];",
        fileName: "Source/Items/ForestDoor.c",
        lineNumber: 215,
      },
    },
    p1: {
      type: "Rotation",
      description: "Key-holder rotation (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/ForestDoor.c",
        lineNumber: 217,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Electrode]: {
    flags: "ITEM_FLAGS_USER1: Electrode has been destroyed",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HealthPOW]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FuelPOW]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RiverRock]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "River rock variant (default: first rock)",
      options: { 0: "River rock 1", 1: "River rock 2" },
      codeSample: {
        code: ".type = LEVEL1_ObjType_RiverRock1 + itemPtr->parm[0],",
        fileName: "Source/Items/Items.c",
        lineNumber: 260,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GasMound]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Gas mound and vent variant (default: mound 1)",
      options: { 0: "Mound 1", 1: "Mound 2", 2: "Mound 3" },
      codeSample: {
        code: ".type = LEVEL1_ObjType_GasMound1 + itemPtr->parm[0],",
        fileName: "Source/Items/Items.c",
        lineNumber: 299,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BentPineTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Bent pine tree variant (default: first tree)",
      options: { 0: "Bent pine 1", 1: "Bent pine 2" },
      codeSample: {
        code: ".type 		= LEVEL1_ObjType_BentPine1_Trunk + itemPtr->parm[0],",
        fileName: "Source/Items/Trees.c",
        lineNumber: 548,
      },
    },
    p1: {
      type: "Rotation",
      description: "Y rotation (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[1] * (PI2/8.0);",
        fileName: "Source/Items/Trees.c",
        lineNumber: 539,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Brach]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Initial Y rotation (default: 0°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "newObj->Rot.y = ((float)itemPtr->parm[0]) * (PI2/8.0f);",
        fileName: "Source/Enemies/Enemy_Brach.c",
        lineNumber: 99,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Bypass the per-kind Brach cap (default: off; global enemy cap still applies)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))\t\t\t\t\t\t\t\t// see if always add",
            fileName: "Source/Enemies/Enemy_Brach.c",
            lineNumber: 85,
          },
        },
      ],
    },
  },
  [ItemType.DesertTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Desert tree subtype (default: first tree)",
      options: {
        0: "Tree 1",
        1: "Tree 2",
        2: "Tree 3",
        3: "Tree 4",
        4: "Tree 5",
      },
      codeSample: {
        code: 'if (itemPtr->parm[0] > 4)\n  DoFatalAlert("AddDesertTree: illegal subtype");',
        fileName: "Source/Items/Trees.c",
        lineNumber: 598,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Y rotation selector (0=random; 1-8 select 0° through 315°; default: random)",
      options: {
        0: "Random",
        1: "0°",
        2: "45°",
        3: "90°",
        4: "135°",
        5: "180°",
        6: "225°",
        7: "270°",
        8: "315°",
      },
      codeSample: {
        code: "long rot = itemPtr->parm[1];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 596,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DesertBush]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Desert bush subtype (default: bush 1)",
      options: { 0: "Bush 1", 1: "Bush 2", 2: "Bush 3", 3: "Burnt bush" },
      codeSample: {
        code: ".type = LEVEL2_ObjType_Bush1 + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 239,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [{
        index: 0,
        description: "Render the bush at half size (default: off)",
        codeSample: {
          code: "Boolean halfSizeFlag = (itemPtr->parm[3] & 1);",
          fileName: "Source/Items/Bushes.c",
          lineNumber: 234,
        },
      }],
    },
  },
  [ItemType.Cactus]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Cactus subtype (default: low cactus)",
      options: { 0: "Low", 1: "Small", 2: "Medium" },
      codeSample: {
        code: ".type = LEVEL2_ObjType_Cactus_Low + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 310,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Crystal]: {
    flags: "ITEM_FLAGS_USER1: Crystal has been destroyed",
    p0: {
      type: "TypeSelector",
      description: "Crystal subtype (default: crystal 1)",
      options: { 0: "Crystal 1", 1: "Crystal 2", 2: "Crystal 3" },
      codeSample: {
        code: ".type = LEVEL2_ObjType_Crystal1Base + itemPtr->parm[0],",
        fileName: "Source/Items/Crystals.c",
        lineNumber: 53,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PalmTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Palm tree subtype (default: first palm)",
      options: { 0: "Palm 1", 1: "Palm 2", 2: "Bent palm" },
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 661,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Y rotation selector (0=random; 1-8 select 0° through 315°; default: random)",
      options: {
        0: "Random",
        1: "0°",
        2: "45°",
        3: "90°",
        4: "135°",
        5: "180°",
        6: "225°",
        7: "270°",
        8: "315°",
      },
      codeSample: {
        code: "long rot = itemPtr->parm[1];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 662,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LaserOrb]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ShieldPOW]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Smoker]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Smoke effect (default: black smoke)",
      options: { 0: "Black smoke", 1: "Grey smoke", 2: "Red fumes", 3: "Green fumes" },
      codeSample: {
        code: "newObj = MakeSmoker(x,z, itemPtr->parm[0]);",
        fileName: "Source/Effects/Particles.c",
        lineNumber: 1535,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Flame]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PalmBush]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Palm bush subtype (default: palm bush 1)",
      options: { 0: "Palm bush 1", 1: "Palm bush 2", 2: "Palm bush 3" },
      codeSample: {
        code: ".type = LEVEL2_ObjType_PalmBush1 + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 355,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BurntDesertTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Burnt desert tree variant (default: first tree)",
      options: { 0: "Burnt tree 1", 1: "Burnt tree 2" },
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 725,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HydraTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Hydra tree size (default: small)",
      options: { 0: "Small", 1: "Medium", 2: "Large" },
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 763,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.OddTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Odd tree size (default: small)",
      options: { 0: "Small", 1: "Medium 1", 2: "Medium 2", 3: "Large" },
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Trees.c",
        lineNumber: 800,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GeckoPlant]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Gecko plant size (default: small)",
      options: { 0: "Small", 1: "Medium", 2: "Large" },
      codeSample: {
        code: ".type = LEVEL3_ObjType_GeckoPlant_Small + itemPtr->parm[0],",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 397,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SproutPlant]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Ivy]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Ivy shape (default: small)",
      options: { 0: "Small", 1: "Medium", 2: "Large", 3: "Medium patch", 4: "Large patch" },
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 474,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Ivy color (0=purple, nonzero=red; default: purple)",
      options: { 0: "Purple", 1: "Red" },
      codeSample: {
        code: "short color = itemPtr->parm[1];",
        fileName: "Source/Items/Bushes.c",
        lineNumber: 475,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Asteroid]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Asteroid model (default: cracked)",
      options: { 0: "Cracked", 1: "Asteroid 1", 2: "Asteroid 2" },
      codeSample: {
        code: ".type = LEVEL3_ObjType_Asteroid_Cracked + itemPtr->parm[0],",
        fileName: "Source/Items/Items.c",
        lineNumber: 478,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SwampFallenTree]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Fallen tree variant (default: first tree)",
      options: { 0: "Fallen tree 1", 1: "Fallen tree 2" },
      codeSample: {
        code: ".type = LEVEL3_ObjType_FallenTree1 + itemPtr->parm[0],",
        fileName: "Source/Items/Trees.c",
        lineNumber: 843,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Y rotation selector (0=random; 1-8 select 0° through 315°; default: random)",
      options: { 0: "Random", 1: "0°", 2: "45°", 3: "90°", 4: "135°", 5: "180°", 6: "225°", 7: "270°", 8: "315°" },
      codeSample: {
        code: "if (itemPtr->parm[1] > 0)\n  def.rot = (float)(itemPtr->parm[1]-1) * (PI2/8.0);",
        fileName: "Source/Items/Trees.c",
        lineNumber: 853,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SwampStump]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Stump variant (default: stump 1)",
      options: { 0: "Stump 1", 1: "Stump 2", 2: "Stump 3", 3: "Stump 4" },
      codeSample: {
        code: ".type = LEVEL3_ObjType_Stump1 + itemPtr->parm[0],",
        fileName: "Source/Items/Trees.c",
        lineNumber: 912,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Hole]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Hole group identifier; matching IDs let holes target each other (default: 0)",
      codeSample: {
        code: "newObj->Kind = itemPtr->parm[0];",
        fileName: "Source/Items/Holes.c",
        lineNumber: 72,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FreeLifePOW]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RamphorEnemy]: {
    flags:
      "Unused on the terrain item table; terrain slot 48 is NilAdd and Ramphor is spline-only.",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

const forestRockOptions: Record<number, string> = {
  0: "Rock 1",
  1: "Rock 2",
  2: "Rock 3",
  3: "Rock 4",
  4: "Tall rock 1",
  5: "Tall rock 2",
};

const desertRockOptions: Record<number, string> = {
  0: "Small 1",
  1: "Medium 1",
  2: "Large 1",
  3: "Small 2",
  4: "Medium 2",
  5: "Large 3",
};

const grasslandGrassOptions: Record<number, string> = {
  0: "Grass",
  1: "Grass patch",
};

const swampGrassOptions: Record<number, string> = {
  0: "Single grass",
  1: "Small grass",
  2: "Grass patch",
};

const forestFamilyLevels: readonly number[] = [0, 5, 8];
const desertFamilyLevels: readonly number[] = [1, 4, 6];
const swampLevels: readonly number[] = [2, 3, 7];

/** Returns parameter metadata narrowed to the native level-specific model set. */
export function getNanosaur2ItemParamForLevel(
  itemType: number,
  paramKey: "p0" | "p1" | "p2" | "p3",
  levelNum: number | undefined,
): ParamDescriptionSource | undefined {
  const itemParams = nanosaur2ItemTypeParamsSource[itemType];
  const param = itemParams?.[paramKey];
  if (!itemParams || !param) return undefined;

  if (itemType === ItemType.Rock && levelNum !== undefined) {
    if (swampLevels.includes(levelNum)) return "Unused";
    if (paramKey === "p0" && param !== "Unknown" && param !== "Unused" && param.type === "TypeSelector") {
      if (forestFamilyLevels.includes(levelNum)) return { ...param, options: forestRockOptions };
      if (desertFamilyLevels.includes(levelNum)) return { ...param, options: desertRockOptions };
    }
  }

  if (
    itemType === ItemType.Grass &&
    paramKey === "p0" &&
    levelNum !== undefined &&
    param !== "Unknown" &&
    param !== "Unused" &&
    param.type === "TypeSelector"
  ) {
    if (swampLevels.includes(levelNum)) {
      return { ...param, options: swampGrassOptions };
    }
    if (forestFamilyLevels.includes(levelNum) || desertFamilyLevels.includes(levelNum)) {
      return { ...param, options: grasslandGrassOptions };
    }
  }

  return param;
}

export const nanosaur2ItemTypeParams = defineItemParams(
  "nanosaur2",
  nanosaur2ItemTypeParamsSource,
);

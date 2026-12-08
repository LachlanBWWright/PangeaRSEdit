import {
  defineItemParams,
  type ItemParams,
  type ItemParamsSource,
  type ParamDescriptionSource,
} from "./itemParams";

export enum ItemType {
  StartCoords, // My Start Coords
  Dueler, // 1: dueler
  Building, // 2: building
  HeadStone, // 3: headstone
  Plant, // 4: plant
  DuelRockWall, // 5: rockwall
  Coffin, // 6: coffin
  FrogMan_Shootout, // 7: frogman enemy
  Bandito_Shootout, // 8: bandito shootout
  Barrel, // 9: barrel
  WoodCrate, // 10: wood crate
  HayBale, // 11: hay bale
  ShootoutSaloon, // 12: shooutout saloon
  ShootoutAlley, // 13: shootout alley
  Post, // 14: post
  Flame, // 15: flames
  Smoker, // 16: smoker
  SceneryKangaCow, // 17: kanga cow
  Table, // 18: table
  Chair, // 19: chair
  StampedeKanga, // 20: stampede kanga
  Boost, // 21: boost
  StampedeCamera, // 22: stampede camera
  Wallker, // 23: walker
  DeadTree, // 24: dead tree
  Rock, // 25: canyon rock
  ElectricFence, // 26: electric fence
  Tumbleweed, // 27: tumbleweed
  TremorGrave, // 28: swamp grave
  TeePee, // 29: tee pee
  SwampCabin, // 30: swamp cabin
  TremorAlien_Shootout, // 31: tremor alien
  FreeLifePOW, // 32: free life POW
  SpearSkull, // 33: spear skull
  StampedeKangarex, // 34: stampede kangarex
  Shorty_Shootout, // 35: shorty shootout
  Peso, // 36: peso
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "My Start Coords",
  [ItemType.Dueler]: "Dueler",
  [ItemType.Building]: "Building",
  [ItemType.HeadStone]: "HeadStone",
  [ItemType.Plant]: "Plant",
  [ItemType.DuelRockWall]: "DuelRockWall",
  [ItemType.Coffin]: "Coffin",
  [ItemType.FrogMan_Shootout]: "FrogMan_Shootout",
  [ItemType.Bandito_Shootout]: "Bandito_Shootout",
  [ItemType.Barrel]: "Barrel",
  [ItemType.WoodCrate]: "WoodCrate",
  [ItemType.HayBale]: "HayBale",
  [ItemType.ShootoutSaloon]: "ShootoutSaloon",
  [ItemType.ShootoutAlley]: "ShootoutAlley",
  [ItemType.Post]: "Post",
  [ItemType.Flame]: "Flame",
  [ItemType.Smoker]: "Smoker",
  [ItemType.SceneryKangaCow]: "SceneryKangaCow",
  [ItemType.Table]: "Table",
  [ItemType.Chair]: "Chair",
  [ItemType.StampedeKanga]: "StampedeKanga",
  [ItemType.Boost]: "Boost",
  [ItemType.StampedeCamera]: "StampedeCamera",
  [ItemType.Wallker]: "Wallker",
  [ItemType.DeadTree]: "DeadTree",
  [ItemType.Rock]: "Rock",
  [ItemType.ElectricFence]: "ElectricFence",
  [ItemType.Tumbleweed]: "Tumbleweed",
  [ItemType.TremorGrave]: "TremorGrave",
  [ItemType.TeePee]: "TeePee",
  [ItemType.SwampCabin]: "SwampCabin",
  [ItemType.TremorAlien_Shootout]: "TremorAlien_Shootout",
  [ItemType.FreeLifePOW]: "FreeLifePOW",
  [ItemType.SpearSkull]: "SpearSkull",
  [ItemType.StampedeKangarex]: "StampedeKangarex",
  [ItemType.Shorty_Shootout]: "Shorty_Shootout",
  [ItemType.Peso]: "Peso",
};

type BillyFrontierItemParamsSource = ItemParamsSource;
export type BillyFrontierItemParams = ItemParams;

const billyFrontierItemTypeParamsSource: Record<
  ItemType,
  BillyFrontierItemParamsSource
> = {
  [ItemType.StartCoords]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Starting rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gPlayerInfo.startRotY = (float)itemPtr[i].parm[0] * (PI2/8.0f);",
        fileName: "Source/Terrain/Terrain2.c",
        lineNumber: 211,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Dueler]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Dueler index in the duel sequence",
      min: 0,
      max: 2,
      codeSample: {
        code: "int duelerNum = itemPtr->parm[0];",
        fileName: "Source/System/Areas/Duel.c",
        lineNumber: 388,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float	rot 		= (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/System/Areas/Duel.c",
        lineNumber: 389,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Building]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Building variant",
      defaultValue: 0,
      options: {
        0: "Saloon",
        1: "Express",
        2: "Jailhouse",
        3: "Undertaker",
        4: "Livery",
        5: "Blacksmith",
        6: "Bank",
        7: "Cantina",
        8: "Burning Saloon",
        9: "Burning Express",
        10: "Burning Jailhouse",
        11: "Burning Undertaker",
        12: "Burning Livery",
        13: "Burning Blacksmith",
        14: "Burning Bank",
        15: "Burning Cantina",
        16: "Saloon interior",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = BUILDING_ObjType_Saloon + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 138,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4);",
        fileName: "Source/Items/Items.c",
        lineNumber: 149,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HeadStone]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Headstone variant",
      defaultValue: 0,
      options: {
        0: "Headstone 1",
        1: "Headstone 2",
        2: "Headstone 3",
        3: "Headstone 4",
        4: "Headstone 5",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = TOWN_ObjType_Headstone1 + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 195,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 203,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Plant]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Area-specific model offset from Cactus in town or Mushroom Tree in swamp",
      min: 0,
      codeSample: {
        code: "gNewObjectDefinition.type 		= TOWN_ObjType_Cactus + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 225,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DuelRockWall]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Coffin]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Coffin variant",
      defaultValue: 0,
      options: { 0: "Coffin", 1: "Coffin Stack" },
      codeSample: {
        code: "gNewObjectDefinition.type = TOWN_ObjType_Coffin + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 268,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 276,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FrogMan_Shootout]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Stop point (target position for enemy movement)",
      min: 0,
      max: 19,
      codeSample: {
        code: "short	stopPoint 	= itemPtr->parm[0];",
        fileName: "Source/Enemy/Enemy_FrogMan.c",
        lineNumber: 62,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float	rot 		= (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Enemy/Enemy_FrogMan.c",
        lineNumber: 63,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Bandito_Shootout]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Stop point (target position for enemy movement)",
      min: 0,
      max: 19,
      codeSample: {
        code: "short	stopPoint 	= itemPtr->parm[0];",
        fileName: "Source/Enemy/Enemy_Bandito.c",
        lineNumber: 233,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Initial duck direction",
      defaultValue: 0,
      options: { 0: "Duck down", 1: "Duck left", 2: "Duck right" },
      codeSample: {
        code: "short	actionType 	= itemPtr->parm[1];",
        fileName: "Source/Enemy/Enemy_Bandito.c",
        lineNumber: 234,
      },
    },
    p2: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[2] * (PI2/8);",
        fileName: "Source/Enemy/Enemy_Bandito.c",
        lineNumber: 235,
      },
    },
    p3: "Unused",
  },
  [ItemType.Barrel]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Barrel model and behavior",
      defaultValue: 0,
      options: { 0: "Barrel", 1: "TNT barrel", 2: "Frog barrel" },
      codeSample: {
        code: "gNewObjectDefinition.type 		= GLOBAL_ObjType_Barrel + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 297,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WoodCrate]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Crate model",
      defaultValue: 0,
      options: {
        0: "Wood crate",
        1: "Wood crate stack",
        2: "Metal crate",
        3: "Metal crate stack",
      },
      codeSample: {
        code: "int		type = itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 327,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 339,
      },
    },
    p2: {
      type: "TypeSelector",
      description: "Crate contents",
      defaultValue: 0,
      options: {
        0: "Empty",
        1: "Shield POW",
        2: "Ammo POW (6 bullets)",
        3: "Peso POW (8 pesos)",
        4: "Free life POW",
        5: "Ammo POW (12 bullets)",
      },
      codeSample: {
        code: "newObj->Kind = itemPtr->parm[2]; // what kind of contents are in this crate",
        fileName: "Source/Items/Items.c",
        lineNumber: 352,
      },
    },
    p3: "Unused",
  },
  [ItemType.HayBale]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Hay bale model variant",
      defaultValue: 0,
      options: {
        0: "Hay bale",
        1: "Hay bale stack",
        2: "Crate debris 0 (native offset alias)",
        3: "Crate debris 1 (native offset alias)",
        4: "Crate debris 2 (native offset alias)",
        5: "Crate debris 3 (native offset alias)",
        6: "Crate debris 4 (native offset alias)",
        7: "Crate debris 5 (native offset alias)",
        8: "Crate debris 6 (native offset alias)",
        9: "Crate debris 7 (native offset alias)",
        10: "Crate debris 8 (native offset alias)",
        11: "Crate debris 9 (native offset alias)",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = GLOBAL_ObjType_HayBale + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 927,
      },
    },
    p1: {
      type: "Rotation",
      description: "Hay bale rotation (0-7, where each unit is 45 degrees)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 936,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ShootoutSaloon]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Shootout saloon rotation in quarter turns",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/System/Areas/Shootout.c",
        lineNumber: 1044,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ShootoutAlley]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Post]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Post type",
      defaultValue: 0,
      options: { 0: "Wood fence post" },
      codeSample: {
        code: "int		type = itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 955,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 972,
      },
    },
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
  [ItemType.Smoker]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Smoke effect",
      defaultValue: 0,
      options: {
        0: "Black smoke",
        1: "Gray smoke",
        2: "Red fumes",
        3: "Green fumes",
      },
      codeSample: {
        code: "newObj = MakeSmoker(x,z, itemPtr->parm[0]);",
        fileName: "Source/Effects/Particles.c",
        lineNumber: 1491,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SceneryKangaCow]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Table]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot 		= (float)itemPtr->parm[0] * (PI2/8);	",
        fileName: "Source/Items/Items.c",
        lineNumber: 1123,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Chair]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot 		= (float)itemPtr->parm[0] * (PI2/8);	",
        fileName: "Source/Items/Items.c",
        lineNumber: 1153,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.StampedeKanga]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Boost]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.StampedeCamera]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Wallker]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DeadTree]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 1183,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Dead tree variant",
      defaultValue: 0,
      options: { 0: "Upright", 1: "Fallen on side" },
      codeSample: {
        code: "gNewObjectDefinition.type = TOWN_ObjType_DeadTree + itemPtr->parm[1];",
        fileName: "Source/Items/Items.c",
        lineNumber: 1175,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Rock]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Area-specific rock model offset",
      min: 0,
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 1226,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 1264,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ElectricFence]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Electric fence rotation (0-7, where each unit is 45 degrees)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 1514,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Tumbleweed]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TremorGrave]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Source/Enemy/Enemy_TremorGhost.c",
        lineNumber: 72,
      },
    },
    p1: {
      type: "Integer",
      description: "Stop point (target position for ghost movement)",
      min: 0,
      max: 19,
      codeSample: {
        code: "short	stopPoint 	= itemPtr->parm[1];",
        fileName: "Source/Enemy/Enemy_TremorGhost.c",
        lineNumber: 61,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TeePee]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Teepee rotation (0-7, where each unit is 45 degrees)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 1426,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SwampCabin]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Swamp cabin rotation (0-7, where each unit is 45 degrees)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Source/Items/Items.c",
        lineNumber: 1453,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TremorAlien_Shootout]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Stop point (target position for enemy movement)",
      min: 0,
      max: 19,
      codeSample: {
        code: "short	stopPoint 	= itemPtr->parm[0];",
        fileName: "Source/Enemy/Enemy_TremorAlien.c",
        lineNumber: 132,
      },
    },
    p1: "Unused",
    p2: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[2] * (PI2/8);",
        fileName: "Source/Enemy/Enemy_TremorAlien.c",
        lineNumber: 133,
      },
    },
    p3: "Unused",
  },
  [ItemType.FreeLifePOW]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SpearSkull]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.StampedeKangarex]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Shorty_Shootout]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Stop point (target position for enemy movement)",
      min: 0,
      max: 19,
      codeSample: {
        code: "short	stopPoint 	= itemPtr->parm[0];",
        fileName: "Source/Enemy/Enemy_Shorty.c",
        lineNumber: 239,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Initial duck direction",
      defaultValue: 0,
      options: { 0: "Duck down", 1: "Duck left", 2: "Duck right" },
      codeSample: {
        code: "short	actionType 	= itemPtr->parm[1];",
        fileName: "Source/Enemy/Enemy_Shorty.c",
        lineNumber: 240,
      },
    },
    p2: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[2] * (PI2/8);",
        fileName: "Source/Enemy/Enemy_Shorty.c",
        lineNumber: 241,
      },
    },
    p3: "Unused",
  },
  [ItemType.Peso]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

type BillyFrontierItemParamKey = "p0" | "p1" | "p2" | "p3";

const townPlantOptions: Record<number, string> = {
  0: "Cactus",
  1: "Dead tree",
};

const swampPlantOptions: Record<number, string> = {
  0: "Mushroom tree",
  1: "Stick tree",
  2: "Plant 1",
  3: "Plant 2",
};

const townRockOptions: Record<number, string> = {
  0: "Tall rock 1",
  1: "Tall rock 2",
  2: "Short rock 1",
  3: "Short rock 2",
};

const swampRockOptions: Record<number, string> = {
  0: "Large rock",
  1: "Medium rock",
  2: "Small rock",
  3: "Tall rock",
  4: "Mound",
};

function withLevelOptions(
  param: ParamDescriptionSource,
  options: Record<number, string>,
): ParamDescriptionSource {
  if (param === "Unknown" || param === "Unused" || param.type !== "Integer") {
    return param;
  }
  return {
    type: "TypeSelector",
    description: param.description,
    options,
    defaultValue: param.defaultValue ?? 0,
    codeSample: param.codeSample,
    additionalCodeSamples: param.additionalCodeSamples,
  };
}

/** Returns area-specific Billy model selectors when a bundled level identifies the area. */
export function getBillyFrontierItemParamForLevel(
  itemType: number,
  paramKey: BillyFrontierItemParamKey,
  levelNum: number | undefined,
): ParamDescriptionSource | undefined {
  const itemParams = Object.entries(billyFrontierItemTypeParamsSource).find(
    ([type]) => Number(type) === itemType,
  )?.[1];
  const param = itemParams?.[paramKey];
  if (!param || levelNum === undefined) return param;

  const isTownLevel = levelNum >= 0 && levelNum <= 4;
  const isSwampLevel = levelNum >= 6 && levelNum <= 10;
  if (itemType === ItemType.Plant && paramKey === "p0") {
    if (isTownLevel) return withLevelOptions(param, townPlantOptions);
    if (isSwampLevel) return withLevelOptions(param, swampPlantOptions);
  }
  if (itemType === ItemType.Rock && paramKey === "p0") {
    if (isTownLevel) return withLevelOptions(param, townRockOptions);
    if (isSwampLevel) return withLevelOptions(param, swampRockOptions);
  }
  return param;
}

export const billyFrontierItemTypeParams = defineItemParams(
  "billyfrontier",
  billyFrontierItemTypeParamsSource,
);

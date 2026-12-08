import {
  ItemParams,
  ItemParamsSource,
  ParamDescriptionSource,
  defineItemParams,
} from "./itemParams";
import { z } from "zod";

function sourceInteger(
  description: string,
  fileName: string,
  lineNumber: number,
  code: string,
  min?: number,
  max?: number,
): ParamDescriptionSource {
  return {
    type: "Integer",
    description,
    min,
    max,
    defaultValue: 0,
    codeSample: { code, fileName, lineNumber },
  };
}

function sourceRotation(
  description: string,
  divisions: number,
  multiplier: string,
  fileName: string,
  lineNumber: number,
  code: string,
): ParamDescriptionSource {
  return {
    type: "Rotation",
    description,
    divisions,
    multiplier,
    defaultValue: 0,
    codeSample: { code, fileName, lineNumber },
  };
}

function sourceTypeSelector(
  description: string,
  options: Record<number, string>,
  fileName: string,
  lineNumber: number,
  code: string,
): ParamDescriptionSource {
  return {
    type: "TypeSelector",
    description,
    options,
    defaultValue: 0,
    codeSample: { code, fileName, lineNumber },
  };
}

function sourceFlag(
  description: string,
  fileName: string,
  lineNumber: number,
  code: string,
): ParamDescriptionSource {
  return {
    type: "Bit Flags",
    flags: [{
      index: 0,
      description,
      codeSample: { code, fileName, lineNumber },
    }],
  };
}

export enum ItemType {
  StartCoords, // My Start Coords
  Cactus, // 1
  WaterPatch, // 2
  Sign, // 3 Signs
  Tree, // 4
  POW, // 5
  FinishLine, // 6
  Vase, // 7
  Rickshaw, // 8
  FlagPole, // 9 Flagpole
  Waterfall, // 10 waterfall
  Token, // 11 token (arrowhead, etc.)
  StickyTiresPOW, // 12
  SuspensionPOW, // 13
  EasterHead, // 14
  DustDevil, // 15
  SnoMan, // 16
  CampFire, // 17
  Yeti, // 18 Yeti
  LavaGenerator, // 19 Lava Generator
  Pillar, // 20 pillar
  Pylon, // 21 pylon
  Boat, // 22 solar boat
  CamelSpline, // 23 camel - SPLINE
  Statue, // 24 statue
  Sphinx, // 25 sphinx head
  TeamTorch, // 26 team torch
  TeamBase, // 27 team base
  BubbleGenerator, // 28
  InvisibilityPOW, // 29
  Rock, // 30 rock
  BrontoNeck, // 31 brontosaur neck
  RockOverhang, // 32 rock overhang
  Vine, // 33 Vine
  AztecHead, // 34 Aztec Head
  BeetleSpline, // 35 beetle- spline
  CastleTower, // 36 castle tower
  Catapult, // 37 catapult
  Gong, // 38 Gong
  House, // 39 Houses
  Cauldron, // 40 Cauldron
  Well, // 41 Well
  Volcano, // 42 volcano
  Clock, // 43 crete clock
  Goddess, // 44 Goddess
  StoneHenge, // 45 stone henge
  Coliseum, // 46 Coliseum
  Stump, // 47 Stump
  Baracade, // 48 Baracade
  VikingFlag, // 49 Viking Flag
  TorchPot, // 50 Torchpot
  Cannon, // 51 Cannon
  Clam, // 52 Clam
  SharkSpline, // 53 Shark - spline
  TrollSpline, // 54 troll - spline
  WeaponsRack, // 55 weapons rack
  Capsule, // 56 Capsule
  SeaMine, // 57 Sea Mine
  PteradactylSpline, // 58 Pteradactyl - spline
  Dragon, // 59 Chinese Dragon
  TarPatch, // 60 Tar Patch
  MummySpline, // 61 Mummy -spline
  TotemPole, // 62 Totem Pole
  Druid, // 63 Druid
  PolarBearSpline, // 64 Polar Bear - spline
  Flower, // 65 flower
  VikingSpline, // 66 Viking - spline
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "My Start Coords",
  [ItemType.Cactus]: "Cactus",
  [ItemType.WaterPatch]: "WaterPatch",
  [ItemType.Sign]: "Sign",
  [ItemType.Tree]: "Tree",
  [ItemType.POW]: "POW",
  [ItemType.FinishLine]: "FinishLine",
  [ItemType.Vase]: "Vase",
  [ItemType.Rickshaw]: "Rickshaw",
  [ItemType.FlagPole]: "FlagPole",
  [ItemType.Waterfall]: "Waterfall",
  [ItemType.Token]: "Token",
  [ItemType.StickyTiresPOW]: "StickyTiresPOW",
  [ItemType.SuspensionPOW]: "SuspensionPOW",
  [ItemType.EasterHead]: "EasterHead",
  [ItemType.DustDevil]: "DustDevil",
  [ItemType.SnoMan]: "SnoMan",
  [ItemType.CampFire]: "CampFire",
  [ItemType.Yeti]: "Yeti",
  [ItemType.LavaGenerator]: "LavaGenerator",
  [ItemType.Pillar]: "Pillar",
  [ItemType.Pylon]: "Pylon",
  [ItemType.Boat]: "Boat",
  [ItemType.CamelSpline]: "CamelSpline",
  [ItemType.Statue]: "Statue",
  [ItemType.Sphinx]: "Sphinx",
  [ItemType.TeamTorch]: "TeamTorch",
  [ItemType.TeamBase]: "TeamBase",
  [ItemType.BubbleGenerator]: "BubbleGenerator",
  [ItemType.InvisibilityPOW]: "InvisibilityPOW",
  [ItemType.Rock]: "Rock",
  [ItemType.BrontoNeck]: "BrontoNeck",
  [ItemType.RockOverhang]: "RockOverhang",
  [ItemType.Vine]: "Vine",
  [ItemType.AztecHead]: "AztecHead",
  [ItemType.BeetleSpline]: "BeetleSpline",
  [ItemType.CastleTower]: "CastleTower",
  [ItemType.Catapult]: "Catapult",
  [ItemType.Gong]: "Gong",
  [ItemType.House]: "House",
  [ItemType.Cauldron]: "Cauldron",
  [ItemType.Well]: "Well",
  [ItemType.Volcano]: "Volcano",
  [ItemType.Clock]: "Clock",
  [ItemType.Goddess]: "Goddess",
  [ItemType.StoneHenge]: "StoneHenge",
  [ItemType.Coliseum]: "Coliseum",
  [ItemType.Stump]: "Stump",
  [ItemType.Baracade]: "Baracade",
  [ItemType.VikingFlag]: "VikingFlag",
  [ItemType.TorchPot]: "TorchPot",
  [ItemType.Cannon]: "Cannon",
  [ItemType.Clam]: "Clam",
  [ItemType.SharkSpline]: "SharkSpline",
  [ItemType.TrollSpline]: "TrollSpline",
  [ItemType.WeaponsRack]: "WeaponsRack",
  [ItemType.Capsule]: "Capsule",
  [ItemType.SeaMine]: "SeaMine",
  [ItemType.PteradactylSpline]: "PteradactylSpline",
  [ItemType.Dragon]: "Dragon",
  [ItemType.TarPatch]: "TarPatch",
  [ItemType.MummySpline]: "MummySpline",
  [ItemType.TotemPole]: "TotemPole",
  [ItemType.Druid]: "Druid",
  [ItemType.PolarBearSpline]: "PolarBearSpline",
  [ItemType.Flower]: "Flower",
  [ItemType.VikingSpline]: "VikingSpline",
};

type CroMagItemParamsSource = ItemParamsSource;
export type CroMagItemParams = ItemParams;

const croMagItemTypeParamsSource: Record<ItemType, CroMagItemParamsSource> = {
  [ItemType.StartCoords]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Player number",
      min: 0,
      max: 5,
      defaultValue: 0,
      codeSample: {
        code: "p = itemPtr[i].parm[0]; // player # is in parm 0",
        fileName: "Source/Terrain/Terrain2.c",
        lineNumber: 248,
      },
    },
    p1: sourceRotation("Starting rotation", 16, "PI2/16", "Source/Terrain/Terrain2.c", 255,
      "gPlayerInfo[p].startRotY = PI2 * ((float)itemPtr[i].parm[1] * (1.0f/16.0f));"),
    p2: "Unknown",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Capture the flag mode flag",
          codeSample: {
            code: "if (gGameMode ==GAME_MODE_CAPTUREFLAG)\n{\n\tif (!(itemPtr[i].parm[3] & 1))\n\t\tcontinue;\n}\nelse\n{\n\tif (itemPtr[i].parm[3] & 1)\n\t\tcontinue;\n}",
            fileName: "Source/Terrain/Terrain2.c",
            lineNumber: 236,
          },
        },
      ],
    },
  },
  [ItemType.Cactus]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Cactus type (values above 1 clamp to Short cactus)",
      options: { 0: "Cactus", 1: "Short cactus" },
      defaultValue: 0,
      codeSample: {
        code: "short	cactusType = itemPtr->parm[0];			// get cactus type",
        fileName: "Source/Items/Triggers.c",
        lineNumber: 776,
      },
    },
    p1: "Unknown",
    p2: "Unknown",
    p3: {
      type: "TypeSelector",
      description: "Solid collision",
      options: { 0: "Solid", 1: "Non-solid" },
      defaultValue: 0,
      codeSample: { code: "Boolean notSolid = itemPtr->parm[3];", fileName: "Source/Items/Triggers.c", lineNumber: 775 },
    },
  },
  [ItemType.WaterPatch]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Water-height table index",
      min: 0,
      max: 5,
      defaultValue: 0,
      codeSample: {
        code: "y = gWaterHeights[gTrackNum][itemPtr->parm[0]];",
        fileName: "Source/Terrain/Liquids.c",
        lineNumber: 118,
      },
    },
    p1: "Unknown",
    p2: "Unknown",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Use fixed height (based on track and type)",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)\t\t\t\t\t\t// see if use fixed height",
            fileName: "Source/Terrain/Liquids.c",
            lineNumber: 116,
          },
        },
      ],
    },
  },
  [ItemType.Sign]: {
    flags: "Unknown",
    p0: sourceTypeSelector("Sign type", { 0: "Fire", 1: "Twister", 2: "Slippery", 3: "Curves", 4: "Ramp", 5: "Snow" },
      "Source/Items/Items.c", 797, ".type = GLOBAL_ObjType_Sign_Fire + itemPtr->parm[0],"),
    p1: sourceRotation("Sign rotation", 8, "PI2/8", "Source/Items/Items.c", 804,
      ".rot = PI2 * ((float)itemPtr->parm[1] * (1.0f/8.0f)),"),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Tree]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Tree type index (meaning varies by track)",
      min: 0,
      max: 3,
      defaultValue: 0,
      codeSample: {
        code: ".type 		= types[gTrackNum][itemPtr->parm[0]],",
        fileName: "Source/Items/Items.c",
        lineNumber: 342,
      },
    },
    p1: "Unknown",
    p2: "Unknown",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Solid collision",
          codeSample: {
            code: "Boolean isSolid = itemPtr->parm[3] & 1;",
            fileName: "Source/Items/Items.c",
              lineNumber: 329,
          },
        },
        {
          index: 1,
          description: "Bump up position (+500 units)",
          codeSample: {
            code: "if (itemPtr->parm[3] & (1<<1))",
            fileName: "Source/Items/Items.c",
              lineNumber: 353,
          },
        },
      ],
    },
  },
  [ItemType.POW]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "POW type",
      options: { 0: "Bone", 1: "Oil slick", 2: "Nitro", 3: "Bird bomb", 4: "Roman candle", 5: "Bottle rocket", 6: "Torpedo", 7: "Freeze", 8: "Mine" },
      defaultValue: 0,
      codeSample: {
        code: "powType = itemPtr->parm[0];								// get POW type",
        fileName: "Source/Items/Triggers.c",
        lineNumber: 203,
      },
    },
    p1: {
      type: "Integer",
      description: "Height offset multiplier (×400 units)",
      min: 0,
      max: 255,
      defaultValue: 0,
      codeSample: {
        code: "heightOff = (float)itemPtr->parm[1] * 400.0f;",
        fileName: "Source/Items/Triggers.c",
        lineNumber: 204,
      },
    },
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.FinishLine]: {
    flags: "Unknown",
    p0: sourceRotation("Finish-line rotation", 8, "PI2/8", "Source/Items/Items.c", 139, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Vase]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Vase rotation",
      divisions: 8,
      multiplier: "PI2/8",
      defaultValue: 0,
      codeSample: {
        code: ".rot = (float)(itemPtr->parm[0]) / 8.0f * PI2,",
        fileName: "Source/Items/Triggers.c",
        lineNumber: 1456,
      },
    },
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Rickshaw]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.FlagPole]: {
    flags: "Unknown",
    p0: sourceRotation("Flag-pole rotation", 8, "PI2/8", "Source/Items/Items.c", 1452, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Waterfall]: {
    flags: "Unknown",
    p0: sourceRotation("Waterfall rotation", 16, "PI2/16", "Source/Terrain/Liquids.c", 238, "rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/16.0f));"),
    p1: sourceInteger("Waterfall scale increment", "Source/Terrain/Liquids.c", 239, "scale = 2.0f + ((float)itemPtr->parm[1] * .3f);", 0, 255),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Token]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.StickyTiresPOW]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.SuspensionPOW]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.EasterHead]: {
    flags: "Unknown",
    p0: sourceRotation("Easter-head rotation", 8, "PI2/8", "Source/Items/Items.c", 425, ".rot = (float)itemPtr->parm[0] / 8.0f * PI2,"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.DustDevil]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.SnoMan]: {
    flags: "Unknown",
    p0: sourceRotation("Snowman rotation", 8, "PI2/8", "Source/Items/Triggers.c", 926, ".rot = (float)(itemPtr->parm[0]) / 8.0f * PI2,"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.CampFire]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Yeti]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.LavaGenerator]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Pillar]: {
    flags: "Unknown",
    p0: sourceInteger("Pillar model variant index (meaning varies by track)", "Source/Items/Items.c", 547, "short type = itemPtr->parm[0];", 0, 3),
    p1: "Unknown",
    p2: "Unknown",
    p3: sourceFlag("Disable solid collision", "Source/Items/Items.c", 546, "Boolean notSolid = itemPtr->parm[3] & 1;"),
  },
  [ItemType.Pylon]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Boat]: {
    flags: "Unknown",
    p0: sourceInteger("Water-height table index", "Source/Items/Items.c", 639, "def.coord.y = gWaterHeights[gTrackNum][itemPtr->parm[0]];", 0, 5),
    p1: sourceRotation("Boat rotation", 8, "PI2/8", "Source/Items/Items.c", 631, ".rot = PI2 * ((float)itemPtr->parm[1] * (1.0f/8.0f)),"),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.CamelSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Statue]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description:
        "Statue type (varies by track: bull statue, cat statue, etc.)",
      codeSample: {
        code: ".type = types[gTrackNum][itemPtr->parm[0]],",
        fileName: "Source/Items/Items.c",
        lineNumber: 719,
      },
    },
    p1: {
      type: "Rotation",
      description: "Statue rotation",
      divisions: 8,
      multiplier: "PI/4",
      defaultValue: 0,
      codeSample: {
        code: ".rot = itemPtr->parm[1] * (PI/4),",
        fileName: "Source/Items/Items.c",
        lineNumber: 725,
      },
    },
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Sphinx]: {
    flags: "Unknown",
    p0: sourceRotation("Sphinx rotation", 4, "PI/2", "Source/Items/Items.c", 765, ".rot = itemPtr->parm[0] * (PI/2),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TeamTorch]: {
    flags: "Unknown",
    p0: sourceInteger("Torch team", "Source/Items/Triggers.c", 1184, "newObj->TorchTeam = itemPtr->parm[0];", 0, 1),
    p1: "Unused",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TeamBase]: {
    flags: "Unknown",
    p0: sourceTypeSelector("Team-base color", { 0: "Red", 1: "Green" }, "Source/Items/Triggers.c", 1341,
      ".type = GLOBAL_ObjType_TeamBaseRed + itemPtr->parm[0],"),
    p1: "Unused",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.BubbleGenerator]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.InvisibilityPOW]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Rock]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Rock type",
      options: { 0: "Grey rock", 1: "Red rock", 2: "Ice rock" },
      defaultValue: 0,
      codeSample: {
        code: ".type = GLOBAL_ObjType_GreyRock + itemPtr->parm[0],",
        fileName: "Source/Items/Items.c",
        lineNumber: 977,
      },
    },
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.BrontoNeck]: {
    flags: "Unknown",
    p0: sourceRotation("Brontosaurus-neck rotation", 8, "PI2/8", "Source/Items/Items.c", 1020, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.RockOverhang]: {
    flags: "Unknown",
    p0: sourceRotation("Rock-overhang rotation", 8, "PI2/8", "Source/Items/Items.c", 1062, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: sourceInteger("Rock-overhang model variant", "Source/Items/Items.c", 1069, "def.type = DESERT_ObjType_RockOverhang + itemPtr->parm[1];", 0, 1),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Vine]: {
    flags: "Unknown",
    p0: sourceRotation("Vine rotation", 8, "PI2/8", "Source/Items/Items.c", 396, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.AztecHead]: {
    flags: "Unknown",
    p0: sourceRotation("Aztec-head rotation", 8, "PI2/8", "Source/Items/Items.c", 1143, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.BeetleSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.CastleTower]: {
    flags: "Unknown",
    p0: sourceTypeSelector("Europe object type offset (also rotates by 45° per value)", {
      0: "Castle tower (0°)", 1: "Siege tower (45°)", 2: "Cauldron (90°)", 3: "Cottage (135°)",
      4: "Lodge (180°)", 5: "Town house (225°)", 6: "Well (270°)", 7: "Cannon (315°)",
      8: "Cannonball (360°)", 9: "Tall pine (405°)", 10: "Wide pine (450°)",
    }, "Source/Items/Items.c", 1174, ".type = EUROPE_ObjType_CastleTower + itemPtr->parm[0],"),
    p1: "Unused",
    p2: "Unknown",
    p3: sourceFlag("Enable solid collision", "Source/Items/Items.c", 1169, "Boolean isSolid = itemPtr->parm[3] & 1;"),
  },
  [ItemType.Catapult]: {
    flags: "Unknown",
    p0: sourceRotation("Catapult rotation", 8, "PI2/8", "Source/Items/Traps.c", 613, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Gong]: {
    flags: "Unknown",
    p0: sourceRotation("Gong rotation", 4, "PI2/4", "Source/Items/Triggers.c", 1675, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/4.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.House]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "House type index (meaning varies by track)",
      min: 0,
      max: 3,
      defaultValue: 0,
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 1290,
      },
    },
    p1: {
      type: "Rotation",
      description: "House rotation",
      divisions: 8,
      multiplier: "PI2/8",
      defaultValue: 0,
      codeSample: {
        code: ".rot = PI2 * ((float)itemPtr->parm[1] * (1.0f/8.0f)),",
        fileName: "Source/Items/Items.c",
        lineNumber: 1298,
      },
    },
    p2: "Unknown",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Non-solid (no collision)",
          codeSample: {
            code: "Boolean notSolid = itemPtr->parm[3] & 1;",
            fileName: "Source/Items/Items.c",
              lineNumber: 1289,
          },
        },
      ],
    },
  },
  [ItemType.Cauldron]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Well]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Volcano]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Clock]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Goddess]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.StoneHenge]: {
    flags: "Unknown",
    p0: sourceTypeSelector("Stonehenge section", { 0: "Post", 1: "Inner henge", 2: "Outer henge" }, "Source/Items/Items.c", 1484, "short type = itemPtr->parm[0];"),
    p1: sourceRotation("Stonehenge rotation", 64, "PI2/64", "Source/Items/Items.c", 1494, ".rot = PI2 * ((float)itemPtr->parm[1] * (1.0f/64.0f)),"),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Coliseum]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Stump]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Baracade]: {
    flags: "Unknown",
    p0: sourceTypeSelector("Barricade model variant", { 0: "Barricade 1", 1: "Barricade 2" }, "Source/Items/Items.c", 941, ".type = SCANDINAVIA_ObjType_Baracade1 + itemPtr->parm[0],"),
    p1: sourceRotation("Barricade rotation", 4, "PI2/4", "Source/Items/Items.c", 946, ".rot = PI2 * ((float)itemPtr->parm[1] * (1.0f/4.0f)),"),
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.VikingFlag]: {
    flags: "Unknown",
    p0: sourceRotation("Viking-flag rotation", 8, "PI2/8", "Source/Items/Items.c", 879, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TorchPot]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Cannon]: {
    flags: "Unknown",
    p0: sourceRotation("Cannon rotation", 8, "PI2/8", "Source/Items/Traps.c", 1074, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Clam]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.SharkSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TrollSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.WeaponsRack]: {
    flags: "Unknown",
    p0: sourceRotation("Weapons-rack rotation", 4, "PI2/4", "Source/Items/Items.c", 912, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/4.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Capsule]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.SeaMine]: {
    flags: "Unknown",
    p0: sourceInteger("Sea-mine height offset increment", "Source/Items/Triggers.c", 1849,
      ".coord.y = GetTerrainY(x,z) + 300.0f + (float)itemPtr->parm[0] * 15.0f,", 0, 255),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.PteradactylSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Dragon]: {
    flags: "Unknown",
    p0: sourceRotation("Dragon rotation", 8, "PI2/8", "Source/Items/Traps.c", 1848, ".rot = PI2 * ((float)itemPtr->parm[0] * (1.0f/8.0f)),"),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TarPatch]: {
    flags: "Unknown",
    p0: sourceInteger("Tar-patch scale increment", "Source/Terrain/Liquids.c", 342, ".scale = 1.0 + (float)(itemPtr->parm[0]) * .5f", 0, 255),
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.MummySpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.TotemPole]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Druid]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.PolarBearSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.Flower]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
  [ItemType.VikingSpline]: {
    flags: "Unknown",
    p0: "Unknown",
    p1: "Unknown",
    p2: "Unknown",
    p3: "Unknown",
  },
};

type CroMagParamKey = "p0" | "p1" | "p2" | "p3";

const nativeUnusedParamsByItemType: Partial<Record<ItemType, readonly CroMagParamKey[]>> = {
  [ItemType.StartCoords]: ["p2"],
  [ItemType.Cactus]: ["p1", "p2"],
  [ItemType.WaterPatch]: ["p1", "p2"],
  [ItemType.Sign]: ["p2", "p3"],
  [ItemType.Tree]: ["p1", "p2"],
  [ItemType.POW]: ["p2", "p3"],
  [ItemType.FinishLine]: ["p1", "p2", "p3"],
  [ItemType.Vase]: ["p1", "p2", "p3"],
  [ItemType.Rickshaw]: ["p0", "p1", "p2", "p3"],
  [ItemType.FlagPole]: ["p1", "p2", "p3"],
  [ItemType.Waterfall]: ["p2", "p3"],
  [ItemType.Token]: ["p0", "p1", "p2", "p3"],
  [ItemType.StickyTiresPOW]: ["p0", "p1", "p2", "p3"],
  [ItemType.SuspensionPOW]: ["p0", "p1", "p2", "p3"],
  [ItemType.EasterHead]: ["p1", "p2", "p3"],
  [ItemType.DustDevil]: ["p0", "p1", "p2", "p3"],
  [ItemType.SnoMan]: ["p1", "p2", "p3"],
  [ItemType.CampFire]: ["p0", "p1", "p2", "p3"],
  [ItemType.Yeti]: ["p0", "p1", "p2", "p3"],
  [ItemType.LavaGenerator]: ["p0", "p1", "p2", "p3"],
  [ItemType.Pillar]: ["p1", "p2"],
  [ItemType.Pylon]: ["p0", "p1", "p2", "p3"],
  [ItemType.Boat]: ["p2", "p3"],
  [ItemType.CamelSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.Statue]: ["p2", "p3"],
  [ItemType.Sphinx]: ["p1", "p2", "p3"],
  [ItemType.TeamTorch]: ["p1", "p2", "p3"],
  [ItemType.TeamBase]: ["p1", "p2", "p3"],
  [ItemType.BubbleGenerator]: ["p0", "p1", "p2", "p3"],
  [ItemType.InvisibilityPOW]: ["p0", "p1", "p2", "p3"],
  [ItemType.Rock]: ["p1", "p2", "p3"],
  [ItemType.BrontoNeck]: ["p1", "p2", "p3"],
  [ItemType.RockOverhang]: ["p2", "p3"],
  [ItemType.Vine]: ["p1", "p2", "p3"],
  [ItemType.AztecHead]: ["p1", "p2", "p3"],
  [ItemType.BeetleSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.CastleTower]: ["p1", "p2"],
  [ItemType.Catapult]: ["p1", "p2", "p3"],
  [ItemType.Gong]: ["p1", "p2", "p3"],
  [ItemType.House]: ["p2"],
  [ItemType.Cauldron]: ["p0", "p1", "p2", "p3"],
  [ItemType.Well]: ["p0", "p1", "p2", "p3"],
  [ItemType.Volcano]: ["p0", "p1", "p2", "p3"],
  [ItemType.Clock]: ["p0", "p1", "p2", "p3"],
  [ItemType.Goddess]: ["p0", "p1", "p2", "p3"],
  [ItemType.StoneHenge]: ["p2", "p3"],
  [ItemType.Coliseum]: ["p0", "p1", "p2", "p3"],
  [ItemType.Stump]: ["p0", "p1", "p2", "p3"],
  [ItemType.Baracade]: ["p2", "p3"],
  [ItemType.VikingFlag]: ["p1", "p2", "p3"],
  [ItemType.TorchPot]: ["p0", "p1", "p2", "p3"],
  [ItemType.Cannon]: ["p1", "p2", "p3"],
  [ItemType.Clam]: ["p0", "p1", "p2", "p3"],
  [ItemType.SharkSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.TrollSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.WeaponsRack]: ["p1", "p2", "p3"],
  [ItemType.Capsule]: ["p0", "p1", "p2", "p3"],
  [ItemType.SeaMine]: ["p1", "p2", "p3"],
  [ItemType.PteradactylSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.Dragon]: ["p1", "p2", "p3"],
  [ItemType.TarPatch]: ["p1", "p2", "p3"],
  [ItemType.MummySpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.TotemPole]: ["p0", "p1", "p2", "p3"],
  [ItemType.Druid]: ["p0", "p1", "p2", "p3"],
  [ItemType.PolarBearSpline]: ["p0", "p1", "p2", "p3"],
  [ItemType.Flower]: ["p0", "p1", "p2", "p3"],
  [ItemType.VikingSpline]: ["p0", "p1", "p2", "p3"],
};

const croMagItemTypeParamsSourceReviewed: Record<ItemType, CroMagItemParamsSource> = (() => {
  const result = { ...croMagItemTypeParamsSource };
  for (let itemType = ItemType.StartCoords; itemType <= ItemType.VikingSpline; itemType += 1) {
    const unusedParams = nativeUnusedParamsByItemType[itemType];
    if (!unusedParams) continue;
    const itemParams = { ...result[itemType] };
    for (const paramKey of unusedParams) itemParams[paramKey] = "Unused";
    itemParams.flags = "Native runtime in-use state (bit 0)";
    result[itemType] = itemParams;
  }
  return result;
})();

const treeOptionsByTrack: readonly (readonly string[])[] = [
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Tree 1", "Tree 2", "Tree 3", "Tree 3"],
  ["Tree", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Tall tree", "Wide tree", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Tall pine", "Wide pine", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Tall pine", "Wide pine", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Tree", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  ...Array.from({ length: 5 }, () => ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"]),
];

const pillarOptionsByTrack: Readonly<Record<number, readonly string[]>> = {
  0: ["Rock column 1", "Rock column 2", "Rock column 3", "Type 0 (native table default)"],
  1: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  2: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  3: ["Column 1", "Column 2", "Column 3", "Column 1"],
  4: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  5: ["Pillar", "Obelisk", "Type 0 (native table default)", "Type 0 (native table default)"],
  6: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  7: ["Lookout tower", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  8: ["Tower", "Column 1", "Column 2", "Type 0 (native table default)"],
  9: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  10: ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  11: ["Column", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
};

const houseOptionsByTrack: Readonly<Record<number, readonly string[]>> = {
  1: ["Hut 1", "Hut 2", "Type 0 (native table default)", "Type 0 (native table default)"],
  2: ["Igloo", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  3: ["House 1", "House 2", "Palace", "Type 0 (native table default)"],
  4: ["House", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"],
  6: ["Cottage", "Lodge", "Town house", "Type 0 (native table default)"],
  7: ["Cabin 1", "Cabin 2", "Cabin 3", "Type 0 (native table default)"],
  8: ["Bug dome", "Saucer dome", "Twinkie dome", "Type 0 (native table default)"],
};

const statueOptionsByTrack: Readonly<Record<number, readonly string[]>> = {
  3: ["Bull statue", "Type 0 (native table default)"],
  5: ["Statue", "Cat statue"],
};

const waterHeightsByTrack: Readonly<Record<number, readonly number[]>> = {
  0: [0, 0, 0, 0, 0, 0],
  1: [700, 0, 0, 0, 0, 0],
  2: [0, 0, 0, 0, 0, 0],
  3: [600, 0, 0, 0, 0, 0],
  4: [0, 0, 0, 0, 0, 0],
  5: [250, 0, 0, 0, 0, 0],
  6: [0, 0, 0, 0, 0, 0],
  7: [0, 0, 0, 0, 0, 0],
  8: [0, 0, 0, 0, 0, 0],
};

const waterHeightOptions = (levelNum: number): readonly string[] => {
  const heights = waterHeightsByTrack[levelNum] ?? [0, 0, 0, 0, 0, 0];
  return heights.map((height, index) => `Index ${index} (${height} units)`);
};

const croMagItemTypeSchema = z.nativeEnum(ItemType);

function withTrackOptions(
  itemType: ItemType,
  paramKey: CroMagParamKey,
  options: readonly string[],
): ParamDescriptionSource {
  const param = croMagItemTypeParamsSourceReviewed[itemType][paramKey];
  if (typeof param === "string" || param.type !== "Integer") return param;
  return {
    type: "TypeSelector",
    description: param.description,
    options: Object.fromEntries(options.map((label, index) => [index, label])),
    defaultValue: param.defaultValue ?? 0,
    codeSample: param.codeSample,
    additionalCodeSamples: param.additionalCodeSamples,
  };
}

/** Returns level-aware item parameter metadata for Cro-Mag track-specific variants. */
export function getCroMagItemParamForLevel(
  itemType: number,
  paramKey: CroMagParamKey,
  levelNum: number | undefined,
): ParamDescriptionSource | undefined {
  const itemTypeResult = croMagItemTypeSchema.safeParse(itemType);
  if (!itemTypeResult.success) return undefined;
  const item = itemTypeResult.data;
  const staticParam = croMagItemTypeParamsSourceReviewed[item][paramKey];
  if (levelNum === undefined) return staticParam;

  if (item === ItemType.Tree && paramKey === "p0") {
    return withTrackOptions(item, paramKey, treeOptionsByTrack[levelNum] ?? ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"]);
  }
  if (item === ItemType.Pillar && paramKey === "p0") {
    return withTrackOptions(item, paramKey, pillarOptionsByTrack[levelNum] ?? ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"]);
  }
  if (item === ItemType.House && paramKey === "p0") {
    return withTrackOptions(item, paramKey, houseOptionsByTrack[levelNum] ?? ["Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)", "Type 0 (native table default)"]);
  }
  if (item === ItemType.Statue && paramKey === "p0") {
    return withTrackOptions(item, paramKey, statueOptionsByTrack[levelNum] ?? ["Type 0 (native table default)", "Type 0 (native table default)"]);
  }
  if (item === ItemType.Boat && paramKey === "p0" && levelNum !== 3 && levelNum !== 5) {
    return "Unused";
  }
  if ((item === ItemType.WaterPatch || item === ItemType.Boat) && paramKey === "p0") {
    return withTrackOptions(item, paramKey, waterHeightOptions(levelNum));
  }
  return staticParam;
}

export const croMagItemTypeParams = defineItemParams(
  "cromag",
  croMagItemTypeParamsSourceReviewed,
);

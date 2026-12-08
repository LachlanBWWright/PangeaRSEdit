import { ItemParams, ItemParamsSource, defineItemParams, type ParamDescriptionSource } from "./itemParams";
import type { ItemParameterKey } from "./itemParameterValues";

export enum ItemType {
  StartCoords, // My Start Coords
  Snail, // snail
  SprinklerHead, // sprinkler head
  Butterfly, // butterfly pow
  Enemy_Gnome, // gnome
  Daisy, // daisy
  Grass, // grass
  SnailShell, // snail shell
  Tulip, // tulip
  Acorn, // acorn
  Enemy_HouseFly, // 10: housefly
  Scarecrow, // 11: scarecrow
  Enemy_EvilPlant, // 12: evil plant
  Door, // 13: lawn door
  RideBall, // 14: ride ball
  BowlingMarble, // 15: bowling marble
  BowlingPins, // 16: bowling pins
  Brick, // 17: brick
  Post, // 18: post
  Chipmunk, // 19: chipmunk
  ShrubRoot, // 20: shrub root
  Pebble, // 21: pebble
  SnakeGenerator, // 22: snake generator
  PoolCoping, // 23: pool coping
  PoolLeaf, // 24: pool leaf
  NilAdd, // 25: ??????
  SquishBerry, // 26: squish berry
  DogHouse, // 27: dog house
  Windmill, // 28: windmill
  Rose, // 29: rose
  TulipPot, // 30: tulip pot
  BeachBall, // 31: beach ball
  ChlorineFloat, // 32: chlorine float
  PoolRingFloat, // 33: pool ring float
  DrainPipe, // 34: drain pipe
  POW, // 35: powerup
  Firecracker, // 36: firecracker
  GlassBottle, // 37: glass bottle
  Enemy_Flea, // 38: flea enemy
  Enemy_Tick, // 39: tick enemy
  SlotCar, // 40: slot car
  LetterBlock, // 41: letter block
  MouseTrap, // 42: mouse trap
  Enemy_ToySoldier, // 43: toy solider
  FinishLine, // 44: finish line
  Enemy_Otto, // 45: otto enemy
  Puzzle, // 46: puzzle
  LegoWall, // 47: lego wall
  FlashLight, // 48: flashlight
  DCell, // 49: d-cell
  Crayon, // 50: crayon
  AntHill, // 51: ant hill
  Enemy_Dragonfly, // 52: dragonfly
  Cloud, // 53: cloud
  Enemy_Frog, // 54: frog
  CardboardBox, // 55: box
  Trampoline, // 56: trampoline
  MothBall, // 57: moth ball
  Vaccum, // 58: vacuume
  ClosetWall, // 59: pci card
  Enemy_Moth, // 60: moth
  Enemy_ComputerBug, // 61: computer bug
  SiliconPart, // 62: silicon part
  NilAdd2,
  BookStack, // 64: book stack
  Enemy_Roach, // 65: roach enemy
  ShoeBox, // 66: shoe box
  PictureFrame, // 67: picture frame
  Enemy_Ant, // 68: ant enemy
  Enemy_PondFish, // 69: fish enemy
  LilyPad, // 70: lily pad
  CatTail, // 71: cat tail
  Bubbler, // 72: bubbler
  PlatformFlower, // 73: platform flower
  FishingLure, // 74: fishing lure
  Silverware, // 75: silvereware
  PicnicBasket, // 76: picnic basket
  Kindling, // 77: kindling
  BeeHive, // 78: bee hive
  SodaCan, // 79: soda can
  Veggie, // 80: veggies
  Jar, // 81: jar
  TinCan, // 82: tin can
  Detergent, // 83: detergent
  BoxWall, // 84: box wall
  GliderPart, // 85: glider part
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "Start Coords",
  [ItemType.Snail]: "Snail",
  [ItemType.SprinklerHead]: "Sprinkler Head",
  [ItemType.Butterfly]: "Butterfly",
  [ItemType.Enemy_Gnome]: "Gnome",
  [ItemType.Daisy]: "Daisy",
  [ItemType.Grass]: "Grass",
  [ItemType.SnailShell]: "Snail Shell",
  [ItemType.Tulip]: "Tulip",
  [ItemType.Acorn]: "Acorn",
  [ItemType.Enemy_HouseFly]: "House Fly",
  [ItemType.Scarecrow]: "Scarecrow",
  [ItemType.Enemy_EvilPlant]: "Evil Plant",
  [ItemType.Door]: "Lawn Door",
  [ItemType.RideBall]: "Ride Ball",
  [ItemType.BowlingMarble]: "Bowling Marble",
  [ItemType.BowlingPins]: "Bowling Pins",
  [ItemType.Brick]: "Brick",
  [ItemType.Post]: "Post",
  [ItemType.Chipmunk]: "Chipmunk",
  [ItemType.ShrubRoot]: "Shrub Root",
  [ItemType.Pebble]: "Pebble",
  [ItemType.SnakeGenerator]: "Snake Generator",
  [ItemType.PoolCoping]: "Pool Coping",
  [ItemType.PoolLeaf]: "Pool Leaf",
  [ItemType.NilAdd]: "Nil Add",
  [ItemType.SquishBerry]: "Squish Berry",
  [ItemType.DogHouse]: "Dog House",
  [ItemType.Windmill]: "Windmill",
  [ItemType.Rose]: "Rose",
  [ItemType.TulipPot]: "Tulip Pot",
  [ItemType.BeachBall]: "Beach Ball",
  [ItemType.ChlorineFloat]: "Chlorine Float",
  [ItemType.PoolRingFloat]: "Pool Ring Float",
  [ItemType.DrainPipe]: "Drain Pipe",
  [ItemType.POW]: "Powerup",
  [ItemType.Firecracker]: "Firecracker",
  [ItemType.GlassBottle]: "Glass Bottle",
  [ItemType.Enemy_Flea]: "Flea Enemy",
  [ItemType.Enemy_Tick]: "Tick Enemy",
  [ItemType.SlotCar]: "Slot Car",
  [ItemType.LetterBlock]: "Letter Block",
  [ItemType.MouseTrap]: "Mouse Trap",
  [ItemType.Enemy_ToySoldier]: "Toy Soldier",
  [ItemType.FinishLine]: "Finish Line",
  [ItemType.Enemy_Otto]: "Otto Enemy",
  [ItemType.Puzzle]: "Puzzle",
  [ItemType.LegoWall]: "Lego Wall",
  [ItemType.FlashLight]: "Flashlight",
  [ItemType.DCell]: "D-cell",
  [ItemType.Crayon]: "Crayon",
  [ItemType.AntHill]: "Ant Hill",
  [ItemType.Enemy_Dragonfly]: "Dragonfly Enemy",
  [ItemType.Cloud]: "Cloud",
  [ItemType.Enemy_Frog]: "Frog Enemy",
  [ItemType.CardboardBox]: "Cardboard Box",
  [ItemType.Trampoline]: "Trampoline",
  [ItemType.MothBall]: "Moth Ball",
  [ItemType.Vaccum]: "Vacuum",
  [ItemType.ClosetWall]: "PCI Card",
  [ItemType.Enemy_Moth]: "Moth Enemy",
  [ItemType.Enemy_ComputerBug]: "Computer Bug Enemy",
  [ItemType.SiliconPart]: "Silicon Part",
  [ItemType.NilAdd2]: "Nil Add 2",
  [ItemType.BookStack]: "Book Stack",
  [ItemType.Enemy_Roach]: "Roach Enemy",
  [ItemType.ShoeBox]: "Shoe Box",
  [ItemType.PictureFrame]: "Picture Frame",
  [ItemType.Enemy_Ant]: "Ant Enemy",
  [ItemType.Enemy_PondFish]: "Pond Fish Enemy",
  [ItemType.LilyPad]: "Lily Pad",
  [ItemType.CatTail]: "Cat Tail",
  [ItemType.Bubbler]: "Bubbler",
  [ItemType.PlatformFlower]: "Platform Flower",
  [ItemType.FishingLure]: "Fishing Lure",
  [ItemType.Silverware]: "Silverware",
  [ItemType.PicnicBasket]: "Picnic Basket",
  [ItemType.Kindling]: "Kindling",
  [ItemType.BeeHive]: "Bee Hive",
  [ItemType.SodaCan]: "Soda Can",
  [ItemType.Veggie]: "Veggie",
  [ItemType.Jar]: "Jar",
  [ItemType.TinCan]: "Tin Can",
  [ItemType.Detergent]: "Detergent",
  [ItemType.BoxWall]: "Box Wall",
  [ItemType.GliderPart]: "Glider Part",
};

type Bugdom2ItemParamsSource = ItemParamsSource;
export type Bugdom2ItemParams = ItemParams;

const bugdom2DefaultParams: Bugdom2ItemParamsSource = {
  flags: "Unknown",
  p0: "Unused",
  p1: "Unused",
  p2: "Unused",
  p3: "Unused",
};

const bugdom2ItemTypeParamsSource: Record<ItemType, Bugdom2ItemParamsSource> = {
  [ItemType.StartCoords]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Starting rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gPlayerInfo.startRotY = (float)itemPtr[i].parm[0] * (PI2/8.0f);\t// calc starting rotation aim",
        fileName: "Source/Terrain/Terrain2.c",
        lineNumber: 241,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Snail]: {
    flags: "ITEM_FLAGS_USER1: Task completed (head attached)",
    p0: {
      type: "TypeSelector",
      description: "Snail kind (0-19)",
      options: {
        0: "Find shell", 1: "Scarecrow head", 2: "Bowling", 3: "Pool",
        4: "Smash berries", 5: "Smash berries end", 6: "Doghouse", 7: "Slot car",
        8: "Rescue mice", 9: "Puzzle", 10: "Mothball", 11: "Silicon door",
        12: "Red clovers", 13: "Fishing", 14: "Picnic", 15: "Beehive",
        16: "Drowning mice", 17: "Glider", 18: "Soda can", 19: "Bottle key",
      },
      codeSample: {
        code: "int\t\tsnailKind = itemPtr->parm[0];",
        fileName: "Source/Items/Snails.c",
        lineNumber: 86,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "snail = MakeSnail(SNAIL_SLOT, x, z, snailKind, itemPtr->parm[2], itemPtr->parm[1], taskCompleted);",
        fileName: "Source/Items/Snails.c",
        lineNumber: 95,
      },
    },
    p2: {
      type: "Integer",
      description: "Key color (if applicable)",
      codeSample: {
        code: "snail = MakeSnail(SNAIL_SLOT, x, z, snailKind, itemPtr->parm[2], itemPtr->parm[1], taskCompleted);",
        fileName: "Source/Items/Snails.c",
        lineNumber: 95,
      },
    },
    p3: "Unused",
  },
  [ItemType.SprinklerHead]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Sprinkler rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = itemPtr->parm[0] * (PI/2);",
        fileName: "Source/Items/Traps.c",
        lineNumber: 121,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Butterfly]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "POW kind (0-12)",
      options: {
        0: "Health", 1: "Flight", 2: "Map", 3: "Free life", 4: "Ram grain",
        5: "Buddy bug", 6: "Red key", 7: "Green key", 8: "Blue key",
        9: "Green clover", 10: "Blue clover", 11: "Gold clover", 12: "Shield",
      },
      codeSample: {
        code: "int\t\tpowKind = itemPtr->parm[0];",
        fileName: "Source/Items/Powerups.c",
        lineNumber: 55,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Regenerating POW",
          codeSample: {
            code: "body->Regenerate = itemPtr->parm[3] & 1; // see if regenerating kind",
            fileName: "Source/Items/Powerups.c",
            lineNumber: 88,
          },
        },
        {
          index: 1,
          description: "Place up high (garbage level)",
          codeSample: {
            code: "Boolean\tupHigh = itemPtr->parm[3] & (1<<1);",
            fileName: "Source/Items/Powerups.c",
            lineNumber: 54,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_Gnome]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Gnome.c",
            lineNumber: 94,
          },
        },
      ],
    },
  },
  [ItemType.Daisy]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Foliage model offset; offsets 3-11 select later foliage models.",
      options: {
        0: "Daisy 1", 1: "Daisy 2", 2: "Daisy 3", 3: "Tulip 1",
        4: "Tulip 2", 5: "Tulip 3", 6: "Tulip 4", 7: "Grass 1",
        8: "Grass 2", 9: "Grass 3", 10: "Shrub root", 11: "Rose",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = FOLIAGE_ObjType_Daisy1 + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 182,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Grass]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Grass model offset; offsets 3-4 select later foliage models.",
      options: {
        0: "Grass 1", 1: "Grass 2", 2: "Grass 3", 3: "Shrub root", 4: "Rose",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = FOLIAGE_ObjType_Grass1 + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 301,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SnailShell]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Tulip]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Foliage model offset from Tulip 1.",
      options: {
        0: "Tulip 1", 1: "Tulip 2", 2: "Tulip 3", 3: "Tulip 4",
        4: "Grass 1", 5: "Grass 2", 6: "Grass 3", 7: "Shrub root", 8: "Rose",
      },
      codeSample: {
        code: "gNewObjectDefinition.type = FOLIAGE_ObjType_Tulip1 + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 236,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Acorn]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Acorn type (0-2: green, blue, or gold)",
      options: { 0: "Green", 1: "Blue", 2: "Gold" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Pickups.c",
        lineNumber: 288,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_HouseFly]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_HouseFly.c",
            lineNumber: 101,
          },
        },
      ],
    },
  },
  [ItemType.Scarecrow]: {
    flags: "ITEM_FLAGS_USER1: Task completed (head attached)",
    p0: {
      type: "Integer",
      description:
        "Scarecrow part (0 = body/shirt base, nonzero = standalone head)",
      codeSample: {
        code: "if (itemPtr->parm[0] == 0)",
        fileName: "Source/Items/Snails.c",
        lineNumber: 812,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_EvilPlant]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Door]: {
    flags: "ITEM_FLAGS_USER1: Door is open or silicon chip 1 is installed | ITEM_FLAGS_USER2: Silicon chip 2 is installed | ITEM_FLAGS_USER3: Silicon battery is installed",
    p0: {
      type: "Rotation",
      description: "Door rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "if (isOpen)\n    gNewObjectDefinition.rot = itemPtr->parm[0] * PI/2 + PI/2;\nelse\n    gNewObjectDefinition.rot = itemPtr->parm[0] * PI/2;",
        fileName: "Source/Items/Items.c",
        lineNumber: 421,
      },
    },
    p1: {
      type: "Integer",
      description:
        "Door model variant (garden/sidewalk/playroom/park: 0=red, 1=green, 2=blue; closet: 0=silicon door, >0=diary door)",
      codeSample: {
        code: "int\t\tdoorColor = itemPtr->parm[1];",
        fileName: "Source/Items/Items.c",
        lineNumber: 366,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RideBall]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Ball rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0f);",
        fileName: "Source/Player/RideBall.c",
        lineNumber: 64,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BowlingMarble]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BowlingPins]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Pin arrangement rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "OGLMatrix3x3_SetRotate(&m, (float)itemPtr->parm[0] * (PI2/8));",
        fileName: "Source/Items/Snails.c",
        lineNumber: 1337,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Brick]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Brick rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * PI/2;",
        fileName: "Source/Items/Items.c",
        lineNumber: 539,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Post]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Post type (varies by level: brick/block/grass etc.)",
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 561,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Chipmunk]: {
    flags: "ITEM_FLAGS_USER1: Task completed (inactive)",
    p0: {
      type: "Rotation",
      description: "Chipmunk rotation (0-7, where each unit = 45°)",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot \t\t= (float)itemPtr->parm[0] * PI2/8;",
        fileName: "Source/Items/Chipmunk.c",
        lineNumber: 127,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Chipmunk kind (see CHIPMUNK_KIND_* constants)",
      options: {
        0: "Checkpoint", 1: "Map", 2: "Reserved kind",
        3: "Mouse trap", 4: "Race", 5: "Inactive",
      },
      codeSample: {
        code: "int\t\tkind = itemPtr->parm[1];",
        fileName: "Source/Items/Chipmunk.c",
        lineNumber: 80,
      },
    },
    p2: {
      type: "Integer",
      description: "Checkpoint number (if kind == CHIPMUNK_KIND_CHECKPOINT)",
      codeSample: {
        code: "newObj->CheckPointNum = itemPtr->parm[2];",
        fileName: "Source/Items/Chipmunk.c",
        lineNumber: 135,
      },
    },
    p3: "Unused",
  },
  [ItemType.ShrubRoot]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Pebble]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Stone type",
      codeSample: {
        code: "gNewObjectDefinition.type \t\t= GARDEN_ObjType_LargeStone + itemPtr->parm[0];",
        fileName: "Source/Items/Items.c",
        lineNumber: 628,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SnakeGenerator]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PoolCoping]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Pool coping rotation (0-3)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot \t\t= (float)itemPtr->parm[0] * (PI2/4.0f);",
        fileName: "Source/Items/Items.c",
        lineNumber: 684,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Is corner piece",
          codeSample: {
            code: "Boolean\tisCorner = itemPtr->parm[3] & 1;\t\t\t\t\t\t\t// see if it's a corner piece",
            fileName: "Source/Items/Items.c",
            lineNumber: 670,
          },
        },
      ],
    },
  },
  [ItemType.PoolLeaf]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Has key",
          codeSample: {
        code: "if (itemPtr->parm[3] & 1)",
            fileName: "Source/Items/Items.c",
            lineNumber: 783,
          },
        },
      ],
    },
  },
  [ItemType.NilAdd]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SquishBerry]: {
    flags: "ITEM_FLAGS_USER1: Is squished (shows as splat)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DogHouse]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description:
        "Dog house rotation (0-3, where each unit = 90°, starting at 180°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = PI + ((float)itemPtr->parm[0] * (PI2/4));",
        fileName: "Source/Items/Items.c",
        lineNumber: 898,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Windmill]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Windmill rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "float r = itemPtr->parm[0] * (PI2/4.0f);",
        fileName: "Source/Items/Traps.c",
        lineNumber: 300,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Rose]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TulipPot]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Pot rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/Items/Items.c",
        lineNumber: 950,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BeachBall]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ChlorineFloat]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PoolRingFloat]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DrainPipe]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.POW]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "POW kind (0=health, 1=flight, 2=map, 3=free life, 4=ram grain, 5=buddy bug, 6=red key, 7=green key, 8=blue key, 9=green clover, 10=blue clover, 11=gold clover, 12=shield)",
      options: {
        0: "Health", 1: "Flight", 2: "Map", 3: "Free life", 4: "Ram grain",
        5: "Buddy bug", 6: "Red key", 7: "Green key", 8: "Blue key",
        9: "Green clover", 10: "Blue clover", 11: "Gold clover", 12: "Shield",
      },
      codeSample: {
        code: "pow = MakePOW(itemPtr->parm[0], &where);",
        fileName: "Source/Items/Powerups.c",
        lineNumber: 586,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Firecracker]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GlassBottle]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Flea]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Flea.c",
            lineNumber: 142,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_Tick]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlotCar]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LetterBlock]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Letter block type (affects model)",
      options: { 0: "Letter block 1", 1: "Letter block 2", 2: "Letter block 3" },
      codeSample: {
        code: "gNewObjectDefinition.type = PLAYROOM_ObjType_LetterBlock1 + itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 55,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.MouseTrap]: {
    flags: "ITEM_FLAGS_USER1: Mouse has been freed from this trap",
    p0: {
      type: "Rotation",
      description: "Trap rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = r = (float)itemPtr->parm[0] * (PI / 2);",
        fileName: "Source/Items/Traps.c",
        lineNumber: 743,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Mouse trap starts primed",
          codeSample: {
            code: "Boolean primed = itemPtr->parm[3] & 0x1;",
            fileName: "Source/Items/Traps.c",
            lineNumber: 723,
          },
        },
        {
          index: 1,
          description: "Mouse trap contains a drowning mouse",
          codeSample: {
            code: "Boolean drowning = itemPtr->parm[3] & (1<<1);",
            fileName: "Source/Items/Traps.c",
            lineNumber: 724,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_ToySoldier]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_ToySoldier.c",
            lineNumber: 112,
          },
        },
      ],
    },
  },
  [ItemType.FinishLine]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Finish line rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Source/Items/SlotCar.c",
        lineNumber: 878,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Otto]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Otto.c",
            lineNumber: 121,
          },
        },
      ],
    },
  },
  [ItemType.Puzzle]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "Puzzle part (0 = full puzzle board, 1-3 = puzzle pieces 1-3)",
      options: {
        0: "Full puzzle board", 1: "Puzzle piece 1",
        2: "Puzzle piece 2", 3: "Puzzle piece 3",
      },
      codeSample: {
        code: "int\t\tpart = itemPtr->parm[0];",
        fileName: "Source/Items/Snails2.c",
        lineNumber: 52,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LegoWall]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "Wall/brick type (0 = full wall, 1-5 = individual brick types)",
      options: {
        0: "Full wall", 1: "Brick 1", 2: "Brick 2",
        3: "Brick 3", 4: "Brick 4", 5: "Brick 5",
      },
      codeSample: {
        code: "int\t\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 372,
      },
    },
    p1: {
      type: "Integer",
      description: "Brick yaw: 0-3 are quarter turns; 4 selects random yaw.",
      codeSample: {
        code: "int\t\tr = itemPtr->parm[1];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 371,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Choose random color brick (for brick types only)",
          codeSample: {
        code: "if (itemPtr->parm[3] & 1)",
            fileName: "Source/Items/Items2.c",
            lineNumber: 410,
          },
        },
      ],
    },
  },
  [ItemType.FlashLight]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DCell]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Crayon]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.AntHill]: {
    flags: "ITEM_FLAGS_USER1: Hill is blown up",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Dragonfly]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_DragonFly.c",
            lineNumber: 96,
          },
        },
      ],
    },
  },
  [ItemType.Cloud]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Frog]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Frog.c",
            lineNumber: 74,
          },
        },
      ],
    },
  },
  [ItemType.CardboardBox]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Box type (0-3, affects model)",
      options: {
        0: "Box 1", 1: "Box 2", 2: "Box 3", 3: "Box 4",
      },
      codeSample: {
        code: "int\t\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 693,
      },
    },
    p1: {
      type: "Integer",
      description: "Stack level; raises the box in stacked arrangements.",
      codeSample: {
        code: "int stackLevel = itemPtr->parm[1];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 692,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Trampoline]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.MothBall]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Vaccum]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ClosetWall]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/Items/Items2.c",
        lineNumber: 793,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Wall type (0 = PCI card, 1 = open book, 2 = closed book)",
      options: { 0: "PCI card", 1: "Open book", 2: "Closed book" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[1];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 779,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Moth]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Moth target ID or path number",
      codeSample: {
        code: "newObj->MothTargetID = itemPtr->parm[0]; // get target ID #",
        fileName: "Source/Enemies/Enemy_Moth.c",
        lineNumber: 124,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Target marker only; when set, no moth model is spawned.",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1) // see if target\n    return(true);",
            fileName: "Source/Enemies/Enemy_Moth.c",
              lineNumber: 92,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_ComputerBug]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_ComputerBug.c",
            lineNumber: 104,
          },
        },
      ],
    },
  },
  [ItemType.SiliconPart]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Closet model offset from Chip 1 (0=Chip 1, 1=Chip 2, 2=Battery).",
      min: 0,
      max: 11,
      codeSample: {
        code: "Boolean\tpart = itemPtr->parm[0];",
        fileName: "Source/Items/Pickups.c",
        lineNumber: 681,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.NilAdd2]: bugdom2DefaultParams,
  [ItemType.BookStack]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description:
        "Book stack type (0=flat book, 1=book stack, 2=tall book stack)",
      options: { 0: "Flat book", 1: "Book stack", 2: "Tall book stack" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 814,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4);",
        fileName: "Source/Items/Items2.c",
        lineNumber: 831,
      },
    },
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
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Roach.c",
            lineNumber: 132,
          },
        },
      ],
    },
  },
  [ItemType.ShoeBox]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Shoe box rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Source/Items/Items2.c",
        lineNumber: 754,
      },
    },
    p1: {
      type: "Integer",
      description: "Stack level",
      codeSample: {
        code: "int\t\tstackLevel = itemPtr->parm[1];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 737,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PictureFrame]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Model offset from Brian (0=Brian, 1=Peter, 2=Tuncer; 3-5 are later closet models).",
      min: 0,
      max: 5,
      codeSample: {
        code: "gNewObjectDefinition.type = CLOSET_ObjType_PictureFrame_Brian + itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 1123,
      },
    },
    p1: {
      type: "Rotation",
      description: "Picture rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI/2);",
        fileName: "Source/Items/Items2.c",
        lineNumber: 1131,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Ant]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Food carried by the ant (0=cheese, 1=cherry, 2=olive)",
      options: { 0: "Cheese", 1: "Cherry", 2: "Olive" },
      codeSample: {
        code: "int foodType = itemPtr->parm[0];",
        fileName: "Source/Enemies/Enemy_Ant.c",
        lineNumber: 108,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max enemy limit)",
          codeSample: {
        code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Source/Enemies/Enemy_Ant.c",
            lineNumber: 114,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_PondFish]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LilyPad]: bugdom2DefaultParams,
  [ItemType.CatTail]: bugdom2DefaultParams,
  [ItemType.Bubbler]: bugdom2DefaultParams,
  [ItemType.PlatformFlower]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Flower height variant (0=short, 1=medium, 2=tall).",
      options: { 0: "Short", 1: "Medium", 2: "Tall" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 1241,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FishingLure]: bugdom2DefaultParams,
  [ItemType.Silverware]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Silverware type (0 = fork, 1 = spoon, 2 = knife)",
      options: { 0: "Fork", 1: "Spoon", 2: "Knife" },
      codeSample: {
        code: "gNewObjectDefinition.type = PARK_ObjType_Fork + itemPtr->parm[0];",
        fileName: "Source/Items/Items2.c",
        lineNumber: 1301,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4);",
        fileName: "Source/Items/Items2.c",
        lineNumber: 1309,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PicnicBasket]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Picnic basket rotation in quarter turns",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/Items/Snails2.c",
        lineNumber: 519,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Kindling]: {
    flags: "Unknown",
    p0: {
      type: "Integer",
      description: "Kindling part (0 = leaf; any nonzero value selects twig).",
      codeSample: {
        code: "Boolean\tpart = itemPtr->parm[0];",
        fileName: "Source/Items/BeeHive.c",
        lineNumber: 237,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BeeHive]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SodaCan]: {
    flags: "Unknown",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Veggie]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Vegetable type (0-3)",
      options: { 0: "Banana", 1: "Onion", 2: "Tomato", 3: "Zuke" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items3.c",
        lineNumber: 362,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Jar]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Jar type (0-1)",
      options: { 0: "Jar", 1: "Broken jar" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items3.c",
        lineNumber: 409,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TinCan]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Tin can pose (0=upright/random yaw, 1=lying on its side)",
      options: { 0: "Upright (random yaw)", 1: "On its side" },
      codeSample: {
        code: "int\ttype = itemPtr->parm[0];",
        fileName: "Source/Items/Items3.c",
        lineNumber: 457,
      },
    },
    p1: {
      type: "Rotation",
      description: "Quarter-turn yaw used when p0 = 1.",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4);",
        fileName: "Source/Items/Items3.c",
        lineNumber: 475,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Detergent]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/Items/Items3.c",
        lineNumber: 527,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BoxWall]: {
    flags: "Unknown",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, where each unit = 90°)",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/4);",
        fileName: "Source/Items/Items3.c",
        lineNumber: 570,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GliderPart]: {
    flags: "Unknown",
    p0: {
      type: "TypeSelector",
      description: "Glider part (0=glider body, 1=wheel, 2=propeller)",
      options: { 0: "Glider body", 1: "Wheel", 2: "Propeller" },
      codeSample: {
        code: "int\tpart = itemPtr->parm[0];",
        fileName: "Source/Items/Items3.c",
        lineNumber: 602,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

export const bugdom2ItemTypeParams = defineItemParams(
  "bugdom2",
  bugdom2ItemTypeParamsSource,
);

export function getBugdom2ItemParamForLevel(
  type: number,
  key: ItemParameterKey,
  level: number | undefined,
): ParamDescriptionSource | undefined {
  const gardenOrSidewalk = level === 0 || level === 1;
  const options = type === ItemType.Door && key === "p1"
    ? level === 5 ? ["Silicon door", "Diary door"]
      : level === 7 ? ["Red", "Green"] : ["Red", "Green", "Blue"]
    : type === ItemType.Post && key === "p0"
      ? level === 4 ? ["Block post", "Card post"] : ["Brick post", "Edge post", "Grass post"]
      : type === ItemType.Pebble && key === "p0" ? ["Large", "Medium", "Small"] : undefined;
  if (!options) return undefined;
  if (level !== undefined) {
    if (type === ItemType.Pebble && !gardenOrSidewalk) return "Unused";
    if (type === ItemType.Post && !gardenOrSidewalk && level !== 4) return "Unused";
    if (type === ItemType.Door && !gardenOrSidewalk && ![4, 5, 7, 9].includes(level)) return "Unused";
  }
  const field = type === ItemType.Door ? bugdom2ItemTypeParamsSource[ItemType.Door].p1
    : type === ItemType.Post ? bugdom2ItemTypeParamsSource[ItemType.Post].p0
      : bugdom2ItemTypeParamsSource[ItemType.Pebble].p0;
  if (field === "Unused" || field === "Unknown" || field.type !== "Integer") return undefined;
  return {
    type: "TypeSelector",
    description: field.description,
    options: Object.fromEntries(options.map((label, index) => [index, label])),
    codeSample: field.codeSample,
  };
}

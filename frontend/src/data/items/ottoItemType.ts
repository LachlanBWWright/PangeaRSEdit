import {
  ItemParams,
  ItemParamsSource,
  ParamDescriptionSource,
  defineItemParams,
} from "./itemParams";
import { OttoLevelType } from "@/editor/utils/levelType";
import type { ItemParameterKey, ItemParameterValues } from "./itemParameterValues";

function sourceInteger(
  description: string,
  fileName: string,
  lineNumber: number,
  code: string,
): ParamDescriptionSource {
  return {
    type: "Integer",
    description,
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

function enemyControlFlags(
  fileName: string,
  alwaysAddLine: number,
  regenerateLine: number,
): ParamDescriptionSource {
  return {
    type: "Bit Flags",
    flags: [
      {
        index: 0,
        description: "Always add, bypassing the enemy-count limit",
        codeSample: {
          code: "if (!(itemPtr->parm[3] & 1))",
          fileName,
          lineNumber: alwaysAddLine,
        },
      },
      {
        index: 1,
        description: "Regenerate after defeat",
        codeSample: {
          code: "EnemyRegenerate = itemPtr->parm[3] & (1<<1)",
          fileName,
          lineNumber: regenerateLine,
        },
      },
    ],
  };
}

export enum ItemType {
  StartCoords, // My Start Coords
  BasicPlant, // 1:  basic plant/tree
  SpacePodGenerator, // 2:  space pod
  Enemy_Squooshy, // 3: squooshy enemy
  Human, // 4: Human
  Atom,
  PowerupPod,
  Enemy_BrainAlien, // 7:  brain alien
  Enemy_Onion, // 8:  Onion
  Enemy_Corn, // 9:  Corn
  Enemy_Tomato, // 10:  tomato
  Barn, // 11:  barn
  Silo, // 12:  solo
  WoodenGate, // 13:  wooden gate
  PhonePole, // 14:  phone pole
  Tractor, // 15:  farm tractor
  Sprout, // 16:   sprout
  CornStalk, // 17:  corn stalk
  BigLeafPlant, // 18:  big leaf plant
  MetalGate, // 19:  metal gate
  FencePost, // 20:  fence post
  Windmill, // 21:  windmill
  MetalTub, // 22:  metal tub
  OutHouse, // 23:  outhouse
  Rock, // 24:  rock
  Hay, // 25:  hay bale
  ExitRocket, // 26:  exit rocket
  Checkpoint, // 27:  checkpoint
  SlimePipe, // 28:  slime pipe
  FallingCrystal, // 29:	falling crystal
  Enemy_Blob, // 30:  blob enemy
  BumperBubble, // 31:  bumper bubble
  BasicCrystal, // 32:  basic crystal
  InertBubble, // 33:  soap bubble
  SlimeTree, // 34:  slime tree
  MagnetMonster, // 35:  magnet monster (spline only)
  FallingSlimePlatform, // 36:  falling slime platform
  BubblePump, // 37:  bubble pump
  SlimeMech, // 38:  slime mech
  SpinningPlatform, // 39:  spinning platform
  MovingPlatform, // 40:  moving platform (spline only)
  MachineBoss, // 41:  blob boss machine
  BlobBossTube, // 42: 	blob boss tube
  ScaffoldingPost, // 43:  scaffolding post
  JungleGate, // 44:  jungle gate
  CrunchDoor, // 45:  crunch door
  Manhole, // 46:  manhole
  CloudPlatform, // 47:  cloud platform
  CloudTunnel, // 48:  cloud tunnel
  Enemy_Flamester, // 49:  flamester
  Enemy_GiantLizard, // 50:  giant lizard
  Enemy_FlyTrap, // 51:  venus flytrap
  Enemy_Mantis, // 52:  mantis
  TurtlePlatform, // 53:  turtle platform
  Smashable, // 54:  jungle smashable
  LeafPlatform, // 55:  leaf platform
  HelpBeacon, // 56:  help beacon
  Teleporter, // 57:  teleporter
  ZipLinePost, // 58:  zip line post
  Enemy_Mutant, // 59:  mutant enemy
  Enemy_MutantRobot, // 60:  mutant robot enemy
  HumanScientist, // 61:  scientist human
  ProximityMine, // 62:  proximity mine
  LampPost, // 63:  lamp posts
  DebrisGate, // 64:  debris gate
  GraveStone, // 65:  grave stone
  CrashedShip, // 66:  crashed ship
  ChainReactingMine, // 67:  chain reacting mine
  Rubble, // 68:  rubble
  TeleporterMap, // 69:  teleporter map (UNUSED)
  GreenSteam, // 70:  green steam
  TentacleGenerator, // 71:  tentacle generator
  PitcherPlantBoss, // 72:  pitcher plant boss
  PitcherPod, // 73:  pitcher pod
  TractorBeamPost, // 74:  tractor beam post
  Cannon, // 75:  cannon
  BumperCar, // 76:  bumper car
  TireBumperStrip, // 77:	tire bumper
  Enemy_Clown, // 78:	clown enemy
  Clownfish, // 79: clown fish
  BumperCarPowerPost, // 80: bumper car power post
  Enemy_StrongMan, // 81:	strongman enemy
  BumperCarGate, // 82:  bumper car gate
  RocketSled, // 83: tobogan
  TrapDoor, // 84:  trap door
  ZigZagSlats, // 85:  zig-zag slats
  Unknown, // 86: ?????
  LavaPillar, // 87:  lava pillar
  VolcanoGeneratorZone, // 88:  volcano generator
  JawsBot, // 89:  jaws bot enemy
  IceSaucer, // 90:  ice saucer
  RunwayLights, // 91:  runway lights
  Enemy_IceCube, // 92:  ice cube enemy
  HammerBot, // 93:  HAMMER BOT
  DrillBot, // 94:  drill bot
  SwingerBot, // 95:  swinger bot
  LavaStone, // 96:  lava stone
  Snowball, // 97: 	snowball
  LavaPlatform, // 98:  lava platform
  Smoker, // 99:  smoker
  RadarDish, // 100:  tower / radar dish
  PeopleHut, // 101: people hut
  Beemer, // 102:  bemmer
  Railgun, // 103:  rail gun
  Turret, // 104:  turret
  Enemy_BrainBoss, // 105:  brain boss
  BlobArrow, // 106:  blob arrow
  NeuronStrand, // 107:  neuron strand
  BrainPort, // 108:  brain port */
}

export const itemTypeNames: Record<ItemType, string> = {
  [ItemType.StartCoords]: "My Start Coords",
  [ItemType.BasicPlant]: "Basic Plant",
  [ItemType.SpacePodGenerator]: "Space Pod Generator",
  [ItemType.Enemy_Squooshy]: "Squooshy Enemy",
  [ItemType.Human]: "Human",
  [ItemType.Atom]: "Atom",
  [ItemType.PowerupPod]: "Powerup Pod",
  [ItemType.Enemy_BrainAlien]: "Brain Alien Enemy",
  [ItemType.Enemy_Onion]: "Onion Enemy",
  [ItemType.Enemy_Corn]: "Corn Enemy",
  [ItemType.Enemy_Tomato]: "Tomato Enemy",
  [ItemType.Barn]: "Barn",
  [ItemType.Silo]: "Silo",
  [ItemType.WoodenGate]: "Wooden Gate",
  [ItemType.PhonePole]: "Phone Pole",
  [ItemType.Tractor]: "Farm Tractor",
  [ItemType.Sprout]: "Sprout",
  [ItemType.CornStalk]: "Corn Stalk",
  [ItemType.BigLeafPlant]: "Big Leaf Plant",
  [ItemType.MetalGate]: "Metal Gate",
  [ItemType.FencePost]: "Fence Post",
  [ItemType.Windmill]: "Windmill",
  [ItemType.MetalTub]: "Metal Tub",
  [ItemType.OutHouse]: "Outhouse",
  [ItemType.Rock]: "Rock",
  [ItemType.Hay]: "Hay Bale",
  [ItemType.ExitRocket]: "Exit Rocket",
  [ItemType.Checkpoint]: "Checkpoint",
  [ItemType.SlimePipe]: "Slime Pipe",
  [ItemType.FallingCrystal]: "Falling Crystal",
  [ItemType.MachineBoss]: "Machine Boss",
  [ItemType.BlobBossTube]: "Blob Boss Tube",
  [ItemType.ScaffoldingPost]: "Scaffolding Post",
  [ItemType.JungleGate]: "Jungle Gate",
  [ItemType.CrunchDoor]: "Crunch Door",
  [ItemType.Manhole]: "Manhole",
  [ItemType.CloudPlatform]: "Cloud Platform",
  [ItemType.CloudTunnel]: "Cloud Tunnel",
  [ItemType.Enemy_Flamester]: "Flamester",
  [ItemType.Enemy_GiantLizard]: "Giant Lizard",
  [ItemType.Enemy_FlyTrap]: "Fly Trap",
  [ItemType.Enemy_Mantis]: "Mantis",
  [ItemType.TurtlePlatform]: "Turtle Platform",
  [ItemType.Smashable]: "Smashable",
  [ItemType.LeafPlatform]: "Leaf Platform",
  [ItemType.HelpBeacon]: "Help Beacon",
  [ItemType.Teleporter]: "Teleporter",
  [ItemType.ZipLinePost]: "Zip Line Post",
  [ItemType.Enemy_Mutant]: "Mutant Enemy",
  [ItemType.Enemy_Blob]: "Blob Enemy",
  [ItemType.BumperBubble]: "Bumper Bubble",
  [ItemType.BasicCrystal]: "Basic Crystal",
  [ItemType.InertBubble]: "Soap Bubble",
  [ItemType.SlimeTree]: "Slime Tree",
  [ItemType.MagnetMonster]: "Magnet Monster",
  [ItemType.FallingSlimePlatform]: "Falling Slime Platform",
  [ItemType.BubblePump]: "Bubble Pump",
  [ItemType.SlimeMech]: "Slime Mech",
  [ItemType.SpinningPlatform]: "Spinning Platform",
  [ItemType.MovingPlatform]: "Moving Platform",
  [ItemType.Enemy_MutantRobot]: "Mutant Robot Enemy",
  [ItemType.HumanScientist]: "Scientist Human",
  [ItemType.ProximityMine]: "Proximity Mine",
  [ItemType.LampPost]: "Lamp Posts",
  [ItemType.DebrisGate]: "Debris Gate",
  [ItemType.GraveStone]: "Grave Stone",
  [ItemType.CrashedShip]: "Crashed Ship",
  [ItemType.ChainReactingMine]: "Chain Reacting Mine",
  [ItemType.Rubble]: "Rubble",
  [ItemType.TeleporterMap]: "Teleporter Map",
  [ItemType.GreenSteam]: "Green Steam",
  [ItemType.TentacleGenerator]: "Tentacle Generator",
  [ItemType.PitcherPlantBoss]: "Pitcher Plant Boss",
  [ItemType.PitcherPod]: "Pitcher Pod",
  [ItemType.TractorBeamPost]: "Shepherd Beam Post",
  [ItemType.Cannon]: "Cannon",
  [ItemType.BumperCar]: "Bumper Car",
  [ItemType.TireBumperStrip]: "Tire Bumper",
  [ItemType.Enemy_Clown]: "Clown Enemy",
  [ItemType.Clownfish]: "Clown Fish",
  [ItemType.BumperCarPowerPost]: "Bumper Car Power Post",
  [ItemType.Enemy_StrongMan]: "Strongman Enemy",
  [ItemType.BumperCarGate]: "Bumper Car Gate",
  [ItemType.RocketSled]: "Tobogan",
  [ItemType.TrapDoor]: "Trap Door",
  [ItemType.ZigZagSlats]: "Zig-Zag Slats",
  [ItemType.Unknown]: "Unknown",
  [ItemType.LavaPillar]: "Lava Pillar",
  [ItemType.VolcanoGeneratorZone]: "Volcano Generator",
  [ItemType.JawsBot]: "Jaws Bot",
  [ItemType.IceSaucer]: "Ice Saucer",
  [ItemType.RunwayLights]: "Runway Lights",
  [ItemType.Enemy_IceCube]: "Ice Cube",
  [ItemType.HammerBot]: "Hammer Bot",
  [ItemType.DrillBot]: "Drill Bot",
  [ItemType.SwingerBot]: "Swinger Bot",
  [ItemType.LavaStone]: "Lava Stone",
  [ItemType.Snowball]: "Snowball",
  [ItemType.LavaPlatform]: "Lava Platform",
  [ItemType.Smoker]: "Smoker",
  [ItemType.RadarDish]: "Tower / Radar Dish",
  [ItemType.PeopleHut]: "People Hut",
  [ItemType.Beemer]: "Beemer",
  [ItemType.Railgun]: "Rail Gun",
  [ItemType.Turret]: "Turret",
  [ItemType.Enemy_BrainBoss]: "Brain Boss",
  [ItemType.BlobArrow]: "Blob Arrow",
  [ItemType.NeuronStrand]: "Neuron Strand",
  [ItemType.BrainPort]: "Brain Port",
};

type OttoItemParamsSource = ItemParamsSource;
export type OttoItemParams = ItemParams;

const ottoDefaultParams: OttoItemParamsSource = {
  flags: "Unknown",
  p0: "Unknown",
  p1: "Unknown",
  p2: "Unknown",
  p3: "Unknown",
};

const terrainItemTypeParamsSource: Record<ItemType, OttoItemParamsSource> = {
  [ItemType.StartCoords]: {
    flags: "Used internally by terrain system",
    p0: {
      type: "Rotation",
      description: "Starting aim direction in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gPlayerInfo.startRotY = (float)itemPtr[i].parm[0] * (PI2/8.0f); // calc starting rotation aim",
        fileName: "Terrain/Terrain2.c",
        lineNumber: 282,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BasicPlant]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Plant type",
      options: { 0: "Farm Tree", 1: "Jungle Fern", 2: "Jungle Flower", 3: "Jungle Leafy Plant", 4: "Cloud Topiary 0", 5: "Cloud Topiary 1", 6: "Cloud Topiary 2", 7: "Fire/Ice Pine Tree", 8: "Fire/Ice Snow Tree" },
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get plant type",
        fileName: "Items/Items.c",
        lineNumber: 394,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SpacePodGenerator]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Squooshy]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Enemies/FireIce/Enemy_Squooshy.c",
            lineNumber: 95,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_Squooshy.c",
            lineNumber: 104,
          },
        },
      ],
    },
  },
  [ItemType.Human]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Human type",
      options: { 0: "Farmer", 1: "Bee Woman", 2: "Scientist", 3: "Skirt Lady" },
      codeSample: {
        code: "Byte humanType = itemPtr->parm[0];",
        fileName: "Items/Humans.c",
        lineNumber: 224,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Encased in ice",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)",
            fileName: "Items/Humans.c",
            lineNumber: 234,
          },
        },
      ],
    },
  },
  [ItemType.Atom]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Atom color",
      options: { 0: "Red", 1: "Green", 2: "Blue" },
      codeSample: {
        code: "newObj = MakeAtom(x,ty + yoff,z, itemPtr->parm[0]);",
        fileName: "Items/Powerups.c",
        lineNumber: 133,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Auto-regenerate",
          codeSample: {
            code: "newObj->POWRegenerate = itemPtr->parm[3] & 1;",
            fileName: "Items/Powerups.c",
            lineNumber: 136,
          },
        },
        {
          index: 1,
          description: "Put on terrain only",
          codeSample: {
            code: "if (itemPtr->parm[3] & (1<<1))",
            fileName: "Items/Powerups.c",
            lineNumber: 128,
          },
        },
      ],
    },
  },
  [ItemType.PowerupPod]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description:
        "Powerup type (0=StunPulse, 1=Health, 2=JumpJet, 3=Fuel, 4=SuperNova, 5=Freeze, 6=Magnet, 7=Growth, 8=Flame, 9=Flare, 10=Dart, 11=FreeLife)",
      options: {
        0: "Stun Pulse",
        1: "Health",
        2: "Jump Jet",
        3: "Fuel",
        4: "Super Nova",
        5: "Freeze",
        6: "Magnet",
        7: "Growth",
        8: "Flame",
        9: "Flare",
        10: "Dart",
        11: "Free Life",
      },
      codeSample: {
        code: "newObj->POWType = itemPtr->parm[0];",
        fileName: "Items/Powerups.c",
        lineNumber: 626,
      },
    },
    p1: {
      type: "Integer",
      description: "Atom quantity (if atom type)",
      codeSample: {
        code: "newObj->AtomQuantity = itemPtr->parm[1];",
        fileName: "Items/Powerups.c",
        lineNumber: 628,
      },
    },
    p2: {
      type: "Integer",
      description: "Special parameter for specific uses",
      codeSample: {
        code: "newObj->PowerupParm2 = itemPtr->parm[2];",
        fileName: "Items/Powerups.c",
        lineNumber: 632,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Auto-regenerate",
          codeSample: {
            code: "newObj->POWRegenerate = itemPtr->parm[3] & 1;",
            fileName: "Items/Powerups.c",
            lineNumber: 634,
          },
        },
        {
          index: 1,
          description: "Put on terrain only",
          codeSample: {
            code: "if (itemPtr->parm[3] & (1<<1))",
            fileName: "Items/Powerups.c",
            lineNumber: 593,
          },
        },
        {
          index: 2,
          description: "Balloon container (cloud level)",
          codeSample: {
            code: "if (itemPtr->parm[3] & (1<<2))",
            fileName: "Items/Powerups.c",
            lineNumber: 601,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_BrainAlien]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: sourceFlag("Always add, bypassing the enemy-count limit", "Enemies/Enemy_BrainAlien.c", 108, "if (!(itemPtr->parm[3] & 1))"),
  },
  [ItemType.Enemy_Onion]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/Farm/Enemy_Onion.c",
            lineNumber: 100,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/Farm/Enemy_Onion.c",
            lineNumber: 108,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_Corn]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/Farm/Enemy_Corn.c",
            lineNumber: 98,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/Farm/Enemy_Corn.c",
            lineNumber: 107,
          },
        },
      ],
    },
  },
  [ItemType.Enemy_Tomato]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/Farm/Enemy_Tomato.c",
            lineNumber: 100,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/Farm/Enemy_Tomato.c",
            lineNumber: 109,
          },
        },
      ],
    },
  },
  [ItemType.Barn]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, multiplied by PI/2)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = itemPtr->parm[0] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 145,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Silo]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.WoodenGate]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Gate orientation",
      options: { 0: "0°", 1: "90°" },
      codeSample: {
        code: "if (itemPtr->parm[0] == 1)\n  gNewObjectDefinition.rot = PI/2;\nelse\n  gNewObjectDefinition.rot = 0;",
        fileName: "Items/Triggers.c",
        lineNumber: 201,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PhonePole]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 180° steps",
      divisions: 2,
      multiplier: "PI",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * PI;",
        fileName: "Items/Items.c",
        lineNumber: 207,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Tractor]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Sprout]: {
    flags: "Auto-fade status bits | Saucer target",
    p0: {
      type: "Integer",
      description: "Sprout type (0=Corn, 1=Onion, 2=Tomato)",
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get sprout type",
        fileName: "Items/Items.c",
        lineNumber: 235,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CornStalk]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BigLeafPlant]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.MetalGate]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Gate orientation",
      options: { 0: "0°", 1: "90°" },
      codeSample: {
        code: "if (itemPtr->parm[0] == 1)\n  gNewObjectDefinition.rot = PI/2;\nelse\n  gNewObjectDefinition.rot = 0;",
        fileName: "Items/Triggers.c",
        lineNumber: 439,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FencePost]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description:
        "Post type (0=Wood Farm, 1=Metal Farm, 2=Wood Jungle, 3=Crunch Apocalypse, 4=Brass Cloud, 5=Rock FireIce, 6=Ice FireIce, 7=Neuron Brain)",
      options: {
        0: "Wood Farm",
        1: "Metal Farm",
        2: "Wood Jungle",
        3: "Crunch Apocalypse",
        4: "Brass Cloud",
        5: "Rock FireIce",
        6: "Ice FireIce",
        7: "Neuron Brain",
      },
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get post type",
        fileName: "Items/Items.c",
        lineNumber: 629,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Windmill]: {
    flags: "Auto-fade status bits | Keep back faces | No texture wrap",
    p0: {
      type: "Rotation",
      description: "Rotation (0=0°, 1=90°, 2=180°, 3=270°)",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = r = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 708,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.MetalTub]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.OutHouse]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 545,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Rock]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Rock type (0=Small, 1=Medium, 2=Large)",
      options: { 0: "Small", 1: "Medium", 2: "Large" },
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get rock type",
        fileName: "Items/Items.c",
        lineNumber: 566,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Hay]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Hay bale type (0=Brick, 1=Cylinder)",
      options: { 0: "Brick", 1: "Cylinder" },
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get hay type",
        fileName: "Items/Items.c",
        lineNumber: 596,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 606,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ExitRocket]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rocket rotation in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0f);",
        fileName: "Player/Player.c",
        lineNumber: 529,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Checkpoint]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Checkpoint number.",
      codeSample: {
        code: "base->CheckpointNum = itemPtr->parm[0];",
        fileName: "Items/Triggers.c",
        lineNumber: 705,
      },
    },
    p1: {
      type: "Rotation",
      description: "Respawn facing in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "base->ReincarnationAim = (float)itemPtr->parm[1] * (PI2/8.0f);",
        fileName: "Items/Triggers.c",
        lineNumber: 696,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlimePipe]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Pipe type",
      options: { 0: "Fancy J", 1: "Normal Tube", 2: "M Tube", 3: "Short Tube", 4: "T Tube", 5: "Grate Tube", 6: "Valve Tube" },
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 766,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = r = (float)itemPtr->parm[1] * (PI2/8);",
        fileName: "Items/Items.c",
        lineNumber: 782,
      },
    },
    p2: {
      type: "TypeSelector",
      description: "Slime color",
      options: { 0: "Green", 1: "Red", 2: "Purple" },
      codeSample: {
        code: "slime->OozeColor = itemPtr->parm[2];",
        fileName: "Items/Items.c",
        lineNumber: 885,
      },
    },
    p3: "Unused",
  },
  [ItemType.FallingCrystal]: {
    flags: "Auto-fade status bits | Hidden (starts underground)",
    p0: {
      type: "Rotation",
      description: "Rotation in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0f);",
        fileName: "Items/Traps.c",
        lineNumber: 124,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Crystal color",
      options: { 0: "Blue", 1: "Green", 2: "Red" },
      codeSample: {
        code: "gNewObjectDefinition.type = SLIME_ObjType_FallingCrystal_Blue + itemPtr->parm[1];",
        fileName: "Items/Traps.c",
        lineNumber: 117,
      },
    },
    p2: "Unused",
    p3: sourceFlag("Aim at the player when the crystal grows", "Items/Traps.c", 130, "newObj->Flag[0] = itemPtr->parm[3] & 1;"),
  },
  [ItemType.MachineBoss]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BlobBossTube]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Tube type",
      options: { 0: "Bent tube", 1: "Loop 1", 2: "Loop 2", 3: "Straight tube 1", 4: "Straight tube 2" },
      codeSample: {
        code: "int		type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1671,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI/2",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * PI/2;",
        fileName: "Items/Items.c",
        lineNumber: 1682,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ScaffoldingPost]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Post type (0-3)",
      codeSample: {
        code: "short type = itemPtr->parm[0]; // get post type",
        fileName: "Items/Items.c",
        lineNumber: 1707,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Rubble]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Rubble type (0-6)",
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get rubble type",
        fileName: "Items/Items.c",
        lineNumber: 1904,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4.0f);",
        fileName: "Items/Items.c",
        lineNumber: 1919,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.JungleGate]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "TypeSelector",
      description: "Gate orientation",
      options: { 0: "0°", 1: "90°" },
      codeSample: {
        code: "if (itemPtr->parm[0] == 1)",
        fileName: "Items/Triggers2.c",
        lineNumber: 72,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CrunchDoor]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation (0-3, multiplied by PI/2)",
      divisions: 8,
      multiplier: "PI/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/4.0f);",
        fileName: "Items/Traps.c",
        lineNumber: 1203,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: sourceFlag("Make the crunch door one-way", "Items/Traps.c", 1213, "bottom->OneWay = (itemPtr->parm[3] & 1);"),
  },
  [ItemType.Manhole]: {
    flags: "Auto-fade status bits | Rot Z,X,Y",
    p0: {
      type: "Integer",
      description: "Rotation (0-3, multiplied by PI/2)",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 545,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CloudPlatform]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Platform type (0-2)",
      codeSample: {
        code: "int type = itemPtr->parm[0]; // get platform type",
        fileName: "Items/Items.c",
        lineNumber: 1139,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CloudTunnel]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Rotation (0-3, multiplied by PI/2)",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI/2);",
        fileName: "Items/Items.c",
        lineNumber: 1777,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Flamester]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/FireIce/Enemy_Flamester.c", 90, 99),
  },
  [ItemType.Enemy_GiantLizard]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Jungle/Enemy_GiantLizard.c", 120, 135),
  },
  [ItemType.Enemy_FlyTrap]: {
    flags: "Auto-fade status bits",
    p0: sourceInteger("Initial flytrap rotation", "Enemies/Jungle/Enemy_Flytrap.c", 91, "(float)itemPtr->parm[0] * PI2/8"),
    p1: "Unused",
    p2: "Unused",
    p3: sourceFlag("Always add, bypassing the enemy-count limit", "Enemies/Jungle/Enemy_Flytrap.c", 78, "if (!(itemPtr->parm[3] & 1))"),
  },
  [ItemType.Enemy_Mantis]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Jungle/Enemy_Mantis.c", 96, 110),
  },
  [ItemType.TurtlePlatform]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0f);",
        fileName: "Items/Triggers2.c",
        lineNumber: 265,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Smashable]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Smashable type (0-2)",
      codeSample: {
        code: "short\ttype = itemPtr->parm[0];",
        fileName: "Items/Triggers2.c",
        lineNumber: 354,
      },
    },
    p1: sourceInteger("Smashable rotation", "Items/Triggers2.c", 364, "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/8.0f);"),
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LeafPlatform]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Platform type (0=Short, 1=Medium, 2=Tall, 3=Unused)",
      codeSample: {
        code: "gNewObjectDefinition.type = JUNGLE_ObjType_LeafPlatform0 + itemPtr->parm[0];",
        fileName: "Items/Triggers2.c",
        lineNumber: 423,
      },
    },
    p1: {
      type: "Integer",
      description: "Rotation (0-3, multiplied by PI2/4)",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2 / 4.0f);",
        fileName: "Items/Triggers2.c",
        lineNumber: 430,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.HelpBeacon]: {
    flags: "Auto-fade status bits",
    p0: sourceInteger("Help-message number", "Screens/Infobar.c", 1204, "newObj->MessageNum = itemPtr->parm[0];"),
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Teleporter]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Teleporter ID (0-19)",
      codeSample: {
        code: "int id = itemPtr->parm[0];",
        fileName: "Items/Teleporter.c",
        lineNumber: 96,
      },
    },
    p1: {
      type: "Integer",
      description: "Destination ID (0-19)",
      codeSample: {
        code: "int destinationID = itemPtr->parm[1];",
        fileName: "Items/Teleporter.c",
        lineNumber: 97,
      },
    },
    p2: {
      type: "Integer",
      description: "Rotation (0-7, multiplied by PI2/8)",
      codeSample: {
        code: "float rotation = itemPtr->parm[2] * (PI2/8.0f);",
        fileName: "Items/Teleporter.c",
        lineNumber: 99,
      },
    },
    p3: "Unused",
  },
  [ItemType.ZipLinePost]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Zipline ID (0-14)",
      min: 0,
      max: 14,
      codeSample: {
        code: "newObj->ZipID = itemPtr->parm[0]; // get id#",
        fileName: "Items/ZipLine.c",
        lineNumber: 214,
      },
    },
    p1: {
      type: "Integer",
      description: "Post type (0=Start, 1=End)",
      codeSample: {
        code: "if (itemPtr[i].parm[1] == 0) // see if start or end pt",
        fileName: "Items/ZipLine.c",
        lineNumber: 113,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Mutant]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Apocalypse/Enemy_Mutant.c", 104, 112),
  },
  [ItemType.Enemy_Blob]: {
    flags: "Auto-fade status bits",
    p0: sourceInteger("Blob color type", "Enemies/Slime/Enemy_Blob.c", 94, "newObj->BlobColorType = itemPtr->parm[0];"),
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Slime/Enemy_Blob.c", 83, 92),
  },
  [ItemType.BumperBubble]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BasicCrystal]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Crystal type (0=Blue, 1=Green, 2=Red, 3=Purple)",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1330,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.InertBubble]: {
    flags: "Auto-fade status bits | Aim at camera | Glow",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlimeTree]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description:
        "Tree type (0=Animating Large, 1=Static Large, 2=Static Small)",
      codeSample: {
        code: "switch(itemPtr->parm[0])",
        fileName: "Items/Items.c",
        lineNumber: 1386,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.MagnetMonster]: {
    flags: "Auto-fade status bits | On spline",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.FallingSlimePlatform]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Platform type (0-2)",
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Items/Triggers.c",
        lineNumber: 1077,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BubblePump]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "float r = (float)itemPtr->parm[0] * (PI2/4.0f);",
        fileName: "Items/Traps.c",
        lineNumber: 425,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SlimeMech]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Slime-mech model type",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1139,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.SpinningPlatform]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Platform type (0-3)",
      codeSample: {
        code: "itemPtr->parm[0]",
        fileName: "Items/Triggers.c",
        lineNumber: 1321,
      },
    },
    p1: {
      type: "Integer",
      description: "Initial spin offset (0-3, PI2/8 = PI/4 per step)",
      codeSample: {
        code: "newObj->SpinOffset = (float)itemPtr->parm[1] * (PI2 / 8.0f);",
        fileName: "Items/Triggers.c",
        lineNumber: 1389,
      },
    },

    p2: sourceInteger("Platform height offset", "Items/Triggers.c", 1351, "((float)itemPtr->parm[2] * 10.0f)"),
    p3: sourceFlag("Reverse the platform spin direction", "Items/Triggers.c", 1378, "if (itemPtr->parm[3] & 1)"),
  },
  [ItemType.MovingPlatform]: {
    flags: "Auto-fade status bits | On spline",
    p0: {
      type: "Integer",
      description: "Platform type (0=Blue, 1=Red, 2=Yellow, 3=Green)",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1581,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_MutantRobot]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Apocalypse/Enemy_MutantRobot.c", 112, 126),
  },
  [ItemType.HumanScientist]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description:
        "Ignored on input; AddHumanScientist overwrites parm[0] with HUMAN_TYPE_SCIENTIST before spawning",
      codeSample: {
        code: "itemPtr->parm[0] = HUMAN_TYPE_SCIENTIST;",
        fileName: "Items/Humans.c",
        lineNumber: 1170,
      },
      additionalCodeSamples: [{
        code: "Byte humanType = itemPtr->parm[0];",
        fileName: "Items/Humans.c",
        lineNumber: 224,
      }],
    },
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Encased in ice",
          codeSample: {
            code: "if (itemPtr->parm[3] & 1)",
            fileName: "Items/Humans.c",
            lineNumber: 234,
          },
        },
      ],
    },
  },
  [ItemType.ProximityMine]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LampPost]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Lamp post type (0-2)",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1818,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.DebrisGate]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Gate type (0=Open, 1=Blocked with debris)",
      codeSample: {
        code: "short type = itemPtr->parm[0]; // 0=open, 1=blocked with debris",
        fileName: "Items/Triggers2.c",
        lineNumber: 583,
      },
    },
    p1: {
      type: "TypeSelector",
      description: "Gate orientation",
      options: { 0: "0°", 1: "90°" },
      codeSample: {
        code: "if (itemPtr->parm[1] == 1)\n\t\tgNewObjectDefinition.rot = PI/2;",
        fileName: "Items/Triggers2.c",
        lineNumber: 594,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GraveStone]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Gravestone type (0-4)",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 2092,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4.0f);",
        fileName: "Items/Items.c",
        lineNumber: 2109,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.CrashedShip]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description:
        "Crashed ship subtype; selects the crashed-rocket model and its collision setup.",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1858,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ChainReactingMine]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TeleporterMap]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Map type (0-4)",
      codeSample: {
        code: "int type = itemPtr->parm[0];",
        fileName: "Items/Items.c",
        lineNumber: 1940,
      },
    },
    p1: {
      type: "Rotation",
      description: "Teleporter-map rotation in quarter turns",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[1] * (PI2/4.0f);",
        fileName: "Items/Items.c",
        lineNumber: 1954,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.GreenSteam]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TentacleGenerator]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PitcherPlantBoss]: {
    flags: "ITEM_FLAGS_USER1: Boss has been burned",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PitcherPod]: {
    flags: "ITEM_FLAGS_USER1: Pod has been destroyed",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TractorBeamPost]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Cannon]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 90° steps",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "gNewObjectDefinition.rot 		= (float)itemPtr->parm[0] * (PI2 / 4.0f);",
        fileName: "Items/HumanCannonball.c",
        lineNumber: 55,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BumperCar]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Car ID within the current bumper-car area.",
      max: 7,
      codeSample: {
        code: "id = itemPtr->parm[0];",
        fileName: "Items/BumperCar.c",
        lineNumber: 167,
      },
    },
    p1: {
      type: "Integer",
      description: "Area number used to group bumper cars and gates.",
      max: 2,
      codeSample: {
        code: "area = itemPtr->parm[1];",
        fileName: "Items/BumperCar.c",
        lineNumber: 178,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description:
            "Spawn the player bumper car instead of the clown bumper car.",
          codeSample: {
            code: "int playerCar = itemPtr->parm[3] & 1;",
            fileName: "Items/BumperCar.c",
            lineNumber: 165,
          },
        },
      ],
    },
  },
  [ItemType.TireBumperStrip]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "How many tires in the strip",
      codeSample: {
        code: "short numTires = itemPtr->parm[0];",
        fileName: "Items/BumperCar.c",
        lineNumber: 825,
      },
    },
    p1: {
      type: "Rotation",
      description: "Rotation of the tire strip in 90° steps",
      divisions: 4,
      multiplier: "PI2/4",
      codeSample: {
        code: "float aim = (float)itemPtr->parm[1] * (PI2/4.0f);",
        fileName: "Items/BumperCar.c",
        lineNumber: 826,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BumperCarPowerPost]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "ID of the power post",
      max: 7,
      codeSample: {
        code: "id = itemPtr->parm[0];",
        fileName: "Items/BumperCar.c",
        lineNumber: 920,
      },
    },
    p1: {
      type: "Integer",
      description: "Area number",
      max: 2,
      codeSample: {
        code: "area = itemPtr->parm[1];",
        fileName: "Items/BumperCar.c",
        lineNumber: 919,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_Clown]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/Cloud/Enemy_Clown.c",
            lineNumber: 118,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/Cloud/Enemy_Clown.c",
            lineNumber: 126,
          },
        },
      ],
    },
  },
  [ItemType.Clownfish]: {
    flags: "Auto-fade status bits | On spline",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [ItemType.Enemy_StrongMan]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: enemyControlFlags("Enemies/Cloud/Enemy_StrongMan.c", 110, 118),
  },
  [ItemType.BumperCarGate]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: {
      type: "Integer",
      description: "Area number used to group bumper cars and gates",
      max: 2,
      codeSample: {
        code: "short area = itemPtr->parm[1];",
        fileName: "Items/BumperCar.c",
        lineNumber: 1210,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RocketSled]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Rotation in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "gNewObjectDefinition.rot 		= (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Items/RocketSled.c",
        lineNumber: 67,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.TrapDoor]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.ZigZagSlats]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Slat configuration (0-3)",
      codeSample: {
        code: "gNewObjectDefinition.type = CLOUD_ObjType_ZigZag_Blue + itemPtr->parm[0];",
        fileName: "Items/items2.c",
        lineNumber: 67,
      },
    },
    p1: {
      type: "Integer",
      description: "Rotation (0-3, multiplied by PI/2)",
      codeSample: {
        code: "newObj->ZigOrZag = itemPtr->parm[1];",
        fileName: "Items/items2.c",
        lineNumber: 89,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Unknown]: ottoDefaultParams,
  [ItemType.LavaPillar]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Pillar type (0-2)",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8.0f);",
        fileName: "Items/Volcano.c",
        lineNumber: 67,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.VolcanoGeneratorZone]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.JawsBot]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add, bypassing the enemy-count limit",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))",
            fileName: "Enemies/FireIce/Enemy_JawsBot.c",
            lineNumber: 77,
          },
        },
        {
          index: 1,
          description: "Regenerate after defeat",
          codeSample: {
            code: "body->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_JawsBot.c",
            lineNumber: 87,
          },
        },
      ],
    },
  },
  [ItemType.IceSaucer]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RunwayLights]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Light pattern (0-3)",
      codeSample: {
        code: "r = (float)itemPtr->parm[0] * (PI/8);",
        fileName: "Effects/Sparkle.c",
        lineNumber: 490,
      },
    },
    p1: {
      type: "Integer",
      description: "Number of runway-light sparkles",
      codeSample: {
        code: "numSparkles = itemPtr->parm[1];",
        fileName: "Effects/Sparkle.c",
        lineNumber: 464,
      },
    },
    p2: {
      type: "Integer",
      description: "Runway-light sparkle texture selector",
      codeSample: {
        code: "t = itemPtr->parm[2];",
        fileName: "Effects/Sparkle.c",
        lineNumber: 461,
      },
    },
    p3: {
      type: "Bit Flags",
      flags: [{
        index: 0,
        description: "Flicker the runway lights",
        codeSample: {
          code: "uint8_t flicker = itemPtr->parm[3] & 1;",
          fileName: "Effects/Sparkle.c",
          lineNumber: 444,
        },
      }],
    },
  },
  [ItemType.Enemy_IceCube]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [{
        index: 0,
        description: "Always add, bypassing the enemy-count limit",
        codeSample: {
          code: "if (!(itemPtr->parm[3] & 1))",
          fileName: "Enemies/FireIce/Enemy_IceCube.c",
          lineNumber: 124,
        },
      }, {
        index: 1,
        description: "Regenerate after defeat",
        codeSample: {
          code: "newObj->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
          fileName: "Enemies/FireIce/Enemy_IceCube.c",
          lineNumber: 132,
        },
      }],
    },
  },
  [ItemType.HammerBot]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "body->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_HammerBot.c",
            lineNumber: 90,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "body->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_HammerBot.c",
              lineNumber: 90,
          },
        },
      ],
    },
  },
  [ItemType.DrillBot]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/FireIce/Enemy_DrillBot.c",
            lineNumber: 90,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "body->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_DrillBot.c",
            lineNumber: 99,
          },
        },
      ],
    },
  },
  [ItemType.SwingerBot]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 0,
          description: "Always add (ignore max limit)",
          codeSample: {
            code: "if (!(itemPtr->parm[3] & 1))								// see if always add",
            fileName: "Enemies/FireIce/Enemy_SwingerBot.c",
            lineNumber: 85,
          },
        },
        {
          index: 1,
          description: "Enemy regenerate",
          codeSample: {
            code: "body->EnemyRegenerate = itemPtr->parm[3] & (1<<1);",
            fileName: "Enemies/FireIce/Enemy_SwingerBot.c",
            lineNumber: 95,
          },
        },
      ],
    },
  },
  [ItemType.LavaStone]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Stone type (0-3)",
      codeSample: {
        code: "short type = itemPtr->parm[0];",
        fileName: "Items/items2.c",
        lineNumber: 270,
      },
    },
    p1: {
      type: "Integer",
      description: "Rotation (0-15, multiplied by PI2/16 = PI/8 per step)",
      codeSample: {
        code: "float rot = (float)itemPtr->parm[1] * (PI2/16);",
        fileName: "Items/items2.c",
        lineNumber: 271,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Snowball]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.LavaPlatform]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Smoker]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Smoker type (0-2)",
      codeSample: {
        code: "newObj->Kind = itemPtr->parm[0]; // save smoke kind",
        fileName: "Effects/Effects.c",
        lineNumber: 1686,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.RadarDish]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.PeopleHut]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Number of humans (0 selects a random count from 1 to 8 during initialization)",
      codeSample: {
        code: "short numHumans = itemPtr->parm[0];",
        fileName: "Items/Humans.c",
        lineNumber: 1065,
      },
    },
    p1: {
      type: "Integer",
      description: "Human type",
      codeSample: {
        code: "short humanType = itemPtr->parm[1];",
        fileName: "Items/Humans.c",
        lineNumber: 1064,
      },
    },
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Beemer]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Railgun]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Turret]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.Enemy_BrainBoss]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BlobArrow]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Integer",
      description: "Arrow direction (0-7, multiplied by PI2/8)",
      codeSample: {
        code: "gNewObjectDefinition.rot = (float)itemPtr->parm[0] * (PI2/8);",
        fileName: "Items/items2.c",
        lineNumber: 443,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.NeuronStrand]: {
    flags: "Auto-fade status bits",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
  [ItemType.BrainPort]: {
    flags: "Auto-fade status bits",
    p0: {
      type: "Rotation",
      description: "Portal ID and facing in 45° steps",
      divisions: 8,
      multiplier: "PI2/8",
      codeSample: {
        code: "id = itemPtr->parm[0];",
        fileName: "Enemies/Enemy_BrainBoss.c",
        lineNumber: 982,
      },
    },
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

export const TerrainItemTypeParams = defineItemParams(
  "ottomatic",
  terrainItemTypeParamsSource,
);

export function getOttoItemParamForLevel(
  type: number,
  key: ItemParameterKey,
  levelNum: number | undefined,
  values?: ItemParameterValues,
): ParamDescriptionSource | undefined {
  if (type === ItemType.Unknown) return "Unused";
  if (type !== ItemType.PowerupPod) return undefined;
  const param = terrainItemTypeParamsSource[ItemType.PowerupPod][key];
  if (key === "p1" && values && ![1, 2, 3].includes(values.p0)) return "Unused";
  if (key === "p2" && values) {
    if (values.p0 !== 6) return "Unused";
    return {
      type: "Integer",
      description: "Linked Magnet Monster ID",
      min: 0,
      max: 4,
      codeSample: {
        code: "newObj->MagnetMonsterID = pod->PowerupParm2;",
        fileName: "Items/Powerups.c",
        lineNumber: 1045,
      },
    };
  }
  if (param === "Unused" || param === "Unknown" || levelNum === undefined) return undefined;

  if (key === "p0" && param.type === "TypeSelector") {
    const options = { ...param.options };
    if (levelNum !== OttoLevelType.BlobWorld) delete options[6];
    if (levelNum !== OttoLevelType.Jungle) delete options[7];
    return { ...param, options };
  }
  if (key === "p3" && param.type === "Bit Flags" && levelNum !== OttoLevelType.Cloud) {
    return { ...param, flags: param.flags.map((flag) => flag.index === 2 ? { ...flag, canEnable: false } : flag) };
  }
  return undefined;
}

//Level restriction - Return 0 if available across levels, -1 if item isn't available (wasn't implemented in game)
export function getLevelRestriction(itemType: number): number {
  switch (itemType) {
    case ItemType.StartCoords:
      return 0;
    case ItemType.BasicPlant:
      return 1;
    case ItemType.SpacePodGenerator:
      return 4;
    case ItemType.Enemy_Squooshy:
      return 8;
    case ItemType.Human:
      return 0;
    case ItemType.Atom:
      return 0;
    case ItemType.PowerupPod:
      return 0;
    case ItemType.Enemy_BrainAlien:
      return 0;
    case ItemType.Enemy_Onion:
      return 1;
    case ItemType.Enemy_Corn:
      return 1;
    case ItemType.Enemy_Tomato:
      return 1;
    case ItemType.Barn:
      return 1;
    case ItemType.Silo:
      return 1;
    case ItemType.WoodenGate:
      return 1;
    case ItemType.PhonePole:
      return 1;
    case ItemType.Tractor:
      return 1;
    case ItemType.Sprout:
      return 1;
    case ItemType.CornStalk:
      return 1;
    case ItemType.BigLeafPlant:
      return 1;
    case ItemType.MetalGate:
      return 1;
    case ItemType.FencePost:
      return 1;
    case ItemType.Windmill:
      return 1;
    case ItemType.MetalTub:
      return 1;
    case ItemType.OutHouse:
      return 1;
    case ItemType.Rock:
      return 1;
    case ItemType.Hay:
      return 1;
    case ItemType.ExitRocket:
      return 0;
    case ItemType.Checkpoint:
      return 0;
    case ItemType.SlimePipe:
      return 2;
    case ItemType.FallingCrystal:
      return 2;
    case ItemType.MachineBoss:
      return 2;
    case ItemType.BlobBossTube:
      return 2;
    case ItemType.ScaffoldingPost:
      return 5;
    case ItemType.JungleGate:
      return 6;
    case ItemType.CrunchDoor:
      return 0;
    case ItemType.Manhole:
      return 4;
    case ItemType.CloudPlatform:
      return 5;
    case ItemType.CloudTunnel:
      return 5;
    case ItemType.Enemy_Flamester:
      return 0; //8??
    case ItemType.Enemy_GiantLizard:
      return 6;
    case ItemType.Enemy_FlyTrap:
      return 6;
    case ItemType.Enemy_Mantis:
      return 6;
    case ItemType.TurtlePlatform:
      return 6;
    case ItemType.Smashable:
      return 0; //6???
    case ItemType.LeafPlatform:
      return 6;
    case ItemType.HelpBeacon:
      return 0;
    case ItemType.Teleporter:
      return 0;
    case ItemType.ZipLinePost:
      return 0; /// 0??? ziplines in 4 and 8
    case ItemType.Enemy_Mutant:
      return 4;
    case ItemType.Enemy_Blob:
      return 2;
    case ItemType.BumperBubble:
      return 5;
    case ItemType.BasicCrystal:
      return 0; //2??
    case ItemType.InertBubble:
      return 0;
    case ItemType.SlimeTree:
      return 0;
    case ItemType.MagnetMonster:
      return 2;
    case ItemType.FallingSlimePlatform:
      return 0;
    case ItemType.BubblePump:
      return 0;
    case ItemType.SlimeMech:
      return 0;
    case ItemType.SpinningPlatform:
      return 0; //3?
    case ItemType.MovingPlatform:
      return 0; //3?
    case ItemType.Enemy_MutantRobot:
      return 4;
    case ItemType.HumanScientist:
      return 0;
    case ItemType.ProximityMine:
      return 4;
    case ItemType.LampPost:
      return 4;
    case ItemType.DebrisGate:
      return 4;
    case ItemType.GraveStone:
      return 4;
    case ItemType.CrashedShip:
      return 4;
    case ItemType.ChainReactingMine:
      return 4;
    case ItemType.Rubble:
      return 4;
    case ItemType.TeleporterMap:
      return 4;
    case ItemType.GreenSteam:
      return 4;
    case ItemType.TentacleGenerator:
      return 0;
    case ItemType.PitcherPlantBoss:
      return 0;
    case ItemType.PitcherPod:
      return 0;
    case ItemType.TractorBeamPost:
      return 0;
    case ItemType.Cannon:
      return 5;
    case ItemType.BumperCar:
      return 5;
    case ItemType.TireBumperStrip:
      return 5;
    case ItemType.Enemy_Clown:
      return 5;
    case ItemType.Clownfish:
      return 5;
    case ItemType.BumperCarPowerPost:
      return 5;
    case ItemType.Enemy_StrongMan:
      return 5;
    case ItemType.BumperCarGate:
      return 5;
    case ItemType.RocketSled:
      return 5;
    case ItemType.TrapDoor:
      return 5;
    case ItemType.ZigZagSlats:
      return 5;
    case ItemType.Unknown:
      return -1;
    case ItemType.LavaPillar:
      return 8;
    case ItemType.VolcanoGeneratorZone:
      return 8;
    case ItemType.JawsBot:
      return 8;
    case ItemType.IceSaucer:
      return 8;
    case ItemType.RunwayLights:
      return 0; //???
    case ItemType.Enemy_IceCube:
      return 8;
    case ItemType.HammerBot:
      return 8;
    case ItemType.DrillBot:
      return 8;
    case ItemType.SwingerBot:
      return 8;
    case ItemType.LavaStone:
      return 8;
    case ItemType.Snowball:
      return 8;
    case ItemType.LavaPlatform:
      return 8;
    case ItemType.Smoker:
      return 8;
    case ItemType.RadarDish:
      return 9;
    case ItemType.PeopleHut:
      return 9;
    case ItemType.Beemer:
      return 0; //9???
    case ItemType.Railgun:
      return 9;
    case ItemType.Turret:
      return 9;
    case ItemType.Enemy_BrainBoss:
      return 10;
    case ItemType.BlobArrow:
      return 2; //???
    case ItemType.NeuronStrand:
      return 10;
    case ItemType.BrainPort:
      return 10;
  }

  return 0;
}

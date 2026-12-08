import { ItemParamsSource } from "../items/itemParams";

export enum SplineItemType {
  Enemy_BoxerFly = 3, // 3: ENEMY: BOXERFLY
  Enemy_Slug = 8, // 8: Slug enemy
  Enemy_Ant = 9, // 9: Fireant enemy
  HoneycombPlatform = 26, // 26: Honeycomb platform
  Enemy_Mosquito = 31, // 31: Mosquito Enemy
  Foot = 35, // 35: Foot
  Enemy_Spider = 36, // 36: ENEMY: SPIDER
  Enemy_Caterpiller = 37, // 37: ENEMY: CATERPILLER
  Enemy_Larva = 46, // 46: ENEMY: LARVA
  Enemy_WorkerBee = 48, // 48: ENEMY: WORKER BEE
  Enemy_Roach = 53, // 53: ENEMY: ROACH
  Enemy_Skippy = 54, // 54: ENEMY: SKIPPY
}

export const splineItemTypeNames: Record<SplineItemType, string> = {
  [SplineItemType.Enemy_BoxerFly]: "ENEMY: BOXERFLY",
  [SplineItemType.Enemy_Slug]: "Slug enemy",
  [SplineItemType.Enemy_Ant]: "Fireant enemy",
  [SplineItemType.HoneycombPlatform]: "Honeycomb platform",
  [SplineItemType.Enemy_Mosquito]: "Mosquito Enemy",
  [SplineItemType.Foot]: "Foot",
  [SplineItemType.Enemy_Spider]: "ENEMY: SPIDER",
  [SplineItemType.Enemy_Caterpiller]: "ENEMY: CATERPILLER",
  [SplineItemType.Enemy_Larva]: "ENEMY: LARVA",
  [SplineItemType.Enemy_WorkerBee]: "ENEMY: WORKER BEE",
  [SplineItemType.Enemy_Roach]: "ENEMY: ROACH",
  [SplineItemType.Enemy_Skippy]: "ENEMY: SKIPPY",
};

// Parameter descriptions for each spline item type
export const bugdomSplineItemTypeParams: Record<SplineItemType, ItemParamsSource> = {
  [SplineItemType.Enemy_BoxerFly]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Slug]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Ant]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: {
      type: "Integer",
      description: "Ant attack: 1=rock; any other value=spear",
      codeSample: {
        code: "rockThrower = itemPtr->parm[0] == 1;    // see if rock thrower\n// ...\nnewObj->RockThrower = rockThrower;",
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
          description: "Aggressive behavior flag",
          codeSample: {
            code: "newObj->Aggressive = itemPtr->parm[3] & 1;    // see if aggressive",
            fileName: "src/Enemies/Enemy_Ant.c",
            lineNumber: 155,
          },
        },
      ],
    },
  },

  [SplineItemType.HoneycombPlatform]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: {
      type: "Integer",
      description:
        "Platform height level (0=default height of 11, otherwise use value)",
      min: 0,
      codeSample: {
        code: "if (itemPtr->parm[1] == 0)\n    h = 11;\nelse\n    h = itemPtr->parm[1];\n// ...\ngNewObjectDefinition.coord.y = (h * -50.0f);",
        fileName: "src/Items/Items2.c",
        lineNumber: 872,
      },
    },
    p2: "Unused",
    p3: {
      type: "Bit Flags",
      flags: [
        {
          index: 1,
          description: "Small platform size flag",
          codeSample: {
            code: "Boolean isSmall = itemPtr->parm[3] & (1<<1);\n// ...\nif (isSmall)\n    gNewObjectDefinition.scale = HONEYCOMB_PLATFORM_SCALE2;",
            fileName: "src/Items/Items2.c",
            lineNumber: 867,
          },
        },
        {
          index: 2,
          description: "Zigzag movement flag",
          codeSample: {
            code: "Boolean zigzag = itemPtr->parm[3] & (1<<2);\n// ...\nnewObj->ZigZag = zigzag;",
            fileName: "src/Items/Items2.c",
            lineNumber: 868,
          },
        },
      ],
    },
  },

  [SplineItemType.Enemy_Mosquito]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Foot]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Spider]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Caterpiller]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Larva]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_WorkerBee]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Roach]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },

  [SplineItemType.Enemy_Skippy]: {
    flags: "Runtime item flags (ITEM_FLAGS_INUSE is set by spline priming)",
    p0: "Unused",
    p1: "Unused",
    p2: "Unused",
    p3: "Unused",
  },
};

export type BugdomSplineItemParams = ItemParamsSource;

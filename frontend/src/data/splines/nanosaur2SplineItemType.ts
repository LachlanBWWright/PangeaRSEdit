import { ItemParamsSource } from "../items/itemParams";

export enum SplineItemType {
  Enemy_Raptor = 15, // 15:  raptor enemy
  DustDevil = 16, // 16:
  Enemy_Brach = 26, // 26:  brach
  LaserOrb = 32, // 32: laser orb
  Enemy_Ramphor = 48, // 48
  TimeDemoSpline = 49, // 49
}

export const splineItemTypeNames: Record<SplineItemType, string> = {
  [SplineItemType.Enemy_Raptor]: "Raptor Enemy",
  [SplineItemType.DustDevil]: "Dust Devil",
  [SplineItemType.Enemy_Brach]: "Brach Enemy",
  [SplineItemType.LaserOrb]: "Laser Orb",
  [SplineItemType.Enemy_Ramphor]: "Ramphor Enemy",
  [SplineItemType.TimeDemoSpline]: "Time Demo Spline",
};

// Parameter descriptions for each spline item type
export const nanosaur2SplineItemTypeParams: Record<SplineItemType, ItemParamsSource> =
  {
    [SplineItemType.Enemy_Raptor]: {
      flags: "Native ITEM_FLAGS_INUSE state, set after successful priming",
      p0: "Unused",
      p1: "Unused",
      p2: "Unused",
      p3: "Unused",
    },

    [SplineItemType.DustDevil]: {
      flags: "Native ITEM_FLAGS_INUSE state, set after successful priming",
      p0: "Unused",
      p1: "Unused",
      p2: "Unused",
      p3: "Unused",
    },

    [SplineItemType.Enemy_Brach]: {
      flags: "Native ITEM_FLAGS_INUSE state, set after successful priming",
      p0: "Unused",
      p1: "Unused",
      p2: "Unused",
      p3: "Unused",
    },

    [SplineItemType.LaserOrb]: {
      flags: "Native ITEM_FLAGS_INUSE state, set after successful priming",
      p0: "Unused",
      p1: "Unused",
      p2: "Unused",
      p3: "Unused",
    },

    [SplineItemType.Enemy_Ramphor]: {
      flags: "Native ITEM_FLAGS_INUSE state, set after successful priming",
      p0: {
        type: "Integer",
        description: "Flying height tier (adds 190 units per value; default 0 adds only the base offset)",
        codeSample: {
          code: "long height = itemPtr->parm[0];\n// ...\nnewObj = MakeRamphor(x,z, RAMPHOR_ANIM_FLAP, height);",
          fileName: "Enemy_Ramphor.c",
          lineNumber: 85,
        },
      },
      p1: {
        type: "Integer",
        description: "Speed modifier (spline speed = 180 + 30 per value; default 0 gives 180)",
        codeSample: {
          code: "long speed = itemPtr->parm[1];\n// ...\nnewObj->SplineSpeed = 180 + speed * 30;",
          fileName: "Enemy_Ramphor.c",
          lineNumber: 86,
        },
      },
      p2: "Unused",
      p3: "Unused",
    },

    [SplineItemType.TimeDemoSpline]: {
      flags: "Native ITEM_FLAGS_INUSE state, set when primed during a time demo",
      p0: "Unused",
      p1: "Unused",
      p2: "Unused",
      p3: "Unused",
    },
  };

export type Nanosaur2SplineItemParams = ItemParamsSource;

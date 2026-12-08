import {
  ITEM_BOX_OFFSET,
  ITEM_BOX_SIZE,
  ITEM_TAG_GAP,
} from "@/editor/subviews/shared/nodeVisuals";
import { getItemName } from "@/data/items/getItemNames";
import {
  getLiquidPatchDimensions,
  getLiquidPatchStyle,
} from "@/data/items/liquidPatchItems";
import type { GlobalsInterface } from "@/data/globals/globals";
import type { HoverTagInfo } from "@/editor/subviews/shared/nodeVisuals";
import type { ItemModelFootprint } from "./itemModelFootprint";

export function getItemBoxPosition(
  x: number,
  z: number,
): { x: number; z: number } {
  return { x: x - ITEM_BOX_OFFSET, z: z - ITEM_BOX_OFFSET };
}

export function getStandardItemLayout(
  x: number, z: number, anchorAtItem: boolean, footprint: ItemModelFootprint | undefined,
) {
  if (!anchorAtItem) {
    return {
      origin: getItemBoxPosition(x, z),
      bounds: { x: 0, z: 0, width: ITEM_BOX_SIZE, height: ITEM_BOX_SIZE },
      dragOffset: ITEM_BOX_OFFSET,
    };
  }
  return {
    origin: { x, z },
    bounds: footprint ?? { x: -ITEM_BOX_OFFSET, z: -ITEM_BOX_OFFSET, width: ITEM_BOX_SIZE, height: ITEM_BOX_SIZE },
    dragOffset: 0,
  };
}

export function getDefaultItemHoverTag(
  globals: GlobalsInterface,
  itemType: number,
  itemX: number,
  itemZ: number,
  isSelected: boolean,
  width = ITEM_BOX_SIZE,
): HoverTagInfo {
  return {
    x: itemX + width + ITEM_TAG_GAP,
    y: itemZ,
    text: getItemName(globals, itemType),
    fill: isSelected ? "red" : "blue",
    textColor: "white",
  };
}

export function getLiquidPatchLayout(
  globals: GlobalsInterface,
  itemType: number,
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  levelNumber: number | undefined,
  itemPosX: number,
  itemPosZ: number,
): {
  style: ReturnType<typeof getLiquidPatchStyle>;
  dimensions: ReturnType<typeof getLiquidPatchDimensions>;
  rectX: number;
  rectZ: number;
} | null {
  const style = getLiquidPatchStyle(globals, itemType);
  if (!style) {
    return null;
  }

  const dimensions = getLiquidPatchDimensions(
    globals,
    itemType,
    p0,
    p1,
    p2,
    p3,
    levelNumber,
  );
  const rectX = itemPosX - dimensions.width2D / 2;
  const rectZ = itemPosZ - dimensions.depth2D / 2;
  return {
    style,
    dimensions,
    rectX,
    rectZ,
  };
}

export function getLiquidHoverTag(
  name: string,
  rectX: number,
  width: number,
  itemZ: number,
): HoverTagInfo {
  return {
    x: rectX + width + ITEM_TAG_GAP,
    y: itemZ - ITEM_BOX_OFFSET,
    text: name,
    fill: "red",
    textColor: "white",
  };
}

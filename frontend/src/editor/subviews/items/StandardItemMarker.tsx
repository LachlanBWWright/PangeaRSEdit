import { Image, Rect } from "react-konva";
import { ITEM_BOX_OFFSET, ItemTypeNumber } from "../shared/nodeVisuals";
import type { ItemModelFootprint } from "./itemModelFootprint";

export function StandardItemMarker({
  bounds, itemType, selected, thumbnail, physicalBounds,
}: {
  bounds: ItemModelFootprint;
  itemType: number;
  selected: boolean;
  thumbnail?: HTMLCanvasElement;
  physicalBounds: boolean;
}) {
  const rect = { x: bounds.x, y: bounds.z, width: bounds.width, height: bounds.height };
  return (
    <>
      <Rect
        {...rect}
        stroke="black"
        strokeWidth={selected ? 2 : 1}
        hitStrokeWidth={physicalBounds ? Math.max(1, 8 - Math.min(bounds.width, bounds.height)) : undefined}
        fill={selected ? "red" : "blue"}
        perfectDrawEnabled={false}
      />
      {thumbnail ? (
        <>
          <Image {...rect} image={thumbnail} listening={false} perfectDrawEnabled={false} />
          <Rect
            {...rect}
            stroke="black"
            strokeWidth={physicalBounds && selected ? 2 : 1}
            listening={false}
            perfectDrawEnabled={false}
          />
        </>
      ) : (
        <ItemTypeNumber
          x={bounds.x + bounds.width / 2 - ITEM_BOX_OFFSET}
          y={bounds.z + bounds.height / 2 - ITEM_BOX_OFFSET}
          value={itemType.toString()}
          fill="white"
        />
      )}
    </>
  );
}

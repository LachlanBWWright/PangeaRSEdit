import { useAtom, useAtomValue } from "jotai";
import { Updater } from "use-immer";
import type { SplineData, SplineItem } from "@/python/structSpecs/LevelTypes";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { ItemThumbnail } from "@/components/items/ItemThumbnail";
import { Globals } from "@/data/globals/globals";
import { LevelNumber } from "@/data/globals/levelNumber";
import { getSplineItemName } from "@/data/splines/getSplineItemNames";
import { getItemLevelSupportLabel } from "@/data/items/itemLevelSupport";
import { SelectedSplineItem } from "@/data/splines/splineAtoms";
import { initSplineItem } from "./editSplineItemMenuState";
import { describeSplinePlacement, getSplineItemsInPathOrder } from "./splineLabels";

const ADD_SPLINE_ITEM_VALUE = "AddSplineItem";
const NO_SPLINE_ITEM_SELECTED_VALUE = "NoneSelected";

interface SplineItemPickerProps {
  readonly selectedSpline: number;
  readonly splineItems: readonly SplineItem[];
  readonly setSplineData: Updater<SplineData>;
}

export function SplineItemPicker({ selectedSpline, splineItems, setSplineData }: SplineItemPickerProps) {
  const [selectedSplineItem, setSelectedSplineItem] = useAtom(SelectedSplineItem);
  const globals = useAtomValue(Globals);
  const levelNum = useAtomValue(LevelNumber);
  const selectedItem = selectedSplineItem === undefined ? undefined : splineItems[selectedSplineItem];

  const handleValueChange = (value: string) => {
    if (value === ADD_SPLINE_ITEM_VALUE) {
      setSplineData((draft) => {
        const newItemIndex = initSplineItem(draft, selectedSpline, globals, levelNum);
        if (newItemIndex !== null) setSelectedSplineItem(newItemIndex);
      });
      return;
    }
    setSelectedSplineItem(value === NO_SPLINE_ITEM_SELECTED_VALUE ? undefined : Number.parseInt(value, 10));
  };

  return (
    <Select
      value={selectedItem ? String(selectedSplineItem) : NO_SPLINE_ITEM_SELECTED_VALUE}
      onValueChange={handleValueChange}
    >
      <SelectTrigger aria-label="Spline item" className={`min-w-0 justify-start ${selectedItem ? "rounded-r-none" : ""}`}>
        {selectedItem ? (
          <ItemThumbnail
            game={globals.GAME_TYPE}
            kind="splineItem"
            itemType={selectedItem.type}
            label={getSplineItemName(globals, selectedItem.type)}
            levelNum={levelNum}
            params={selectedItem}
            metadata={describeSplinePlacement(selectedItem)}
            compact
            className="min-w-0"
          />
        ) : (
          "No Item Selected"
        )}
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NO_SPLINE_ITEM_SELECTED_VALUE}>No Item Selected</SelectItem>
        {getSplineItemsInPathOrder(splineItems).map((itemIndex) => {
          const item = splineItems[itemIndex];
          if (!item) return null;
          const support = getItemLevelSupportLabel(globals.GAME_TYPE, "splineItem", item.type, levelNum);
          return (
            <SelectItem key={itemIndex} value={String(itemIndex)}>
              <ItemThumbnail
                game={globals.GAME_TYPE}
                kind="splineItem"
                itemType={item.type}
                label={`${getSplineItemName(globals, item.type)} — ${support}`}
                levelNum={levelNum}
                params={item}
                metadata={describeSplinePlacement(item)}
                compact
              />
            </SelectItem>
          );
        })}
        <SelectItem value={ADD_SPLINE_ITEM_VALUE}>Add New Spline Item</SelectItem>
      </SelectContent>
    </Select>
  );
}

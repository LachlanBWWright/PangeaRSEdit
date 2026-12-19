import type { GlobalsInterface } from "@/data/globals/globals";
import { getItemName } from "@/data/items/getItemNames";
import { describeMapEntry, type MapPoint } from "../shared/mapEntryLabels";
import type { MapSelectionEntry } from "../shared/MapSelection";

interface PlacedItem extends MapPoint {
  readonly type: number;
}

export function getItemSelectionEntries(items: readonly PlacedItem[], globals: GlobalsInterface): MapSelectionEntry[] {
  return items.map((item, index) => ({ index, label: describeMapEntry(getItemName(globals, item.type), [item]) }));
}

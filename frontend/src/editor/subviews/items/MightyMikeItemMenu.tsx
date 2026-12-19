/**
 * Item menu specifically for Mighty Mike levels.
 * Includes a toggle to show/hide item images for ALL items in the canvas.
 */

import { Updater } from "use-immer";
import { ItemData, HeaderData } from "@/python/structSpecs/LevelTypes";
import { atom, useAtom, useAtomValue } from "jotai";
import { memo, useMemo } from "react";
import { Image as ImageIcon, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectValue, SelectContent, SelectTrigger, SelectItem } from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { ClickToAddItem, SelectedItem } from "../../../data/items/itemAtoms";
import { getItemName } from "@/data/items/getItemNames";
import { Globals } from "@/data/globals/globals";
import { CurrentScene } from "@/data/game/gameAtoms";
import { ParamTooltip } from "./ParamTooltip";
import { getParamTooltip } from "./getParamTooltip";
import { EmptyDataPrompt } from "../EmptyDataPrompts";
import { MapSelection } from "../shared/MapSelection";
import { PointCoordinateFields } from "../shared/PointCoordinateFields";
import {
  deleteSelectedMightyMikeItem,
  getMightyMikeItemValues,
  getSelectedMightyMikeItem,
  updateSelectedMightyMikeItemPosition,
} from "@/editor/subviews/items/mightyMikeItemMenuState";
import { MapItemScriptSection } from "@/editor/subviews/scripts/ScriptBindingSection";
import { ENABLE_SCRIPTS } from "@/config/featureFlags";
import { CustomObjectItemPicker } from "./CustomObjectItemPicker";
import { CustomObjectToPlaceAtom, SelectedCustomPlacementAtom } from "../scripts/scriptPlacementSelectionState";
import { ParameterField } from "./ParameterField";
import { itemParameterFields } from "./itemParameterFields";
import { ItemPlacementPicker } from "./ItemPlacementPicker";
import { getParamLabel, getSelectedItemParams, updateSelectedItemParam, updateSelectedItemType } from "./itemMenuState";
import { getItemSelectionEntries } from "./itemSelectionEntries";
import { MightyMikeItemSelectLabel } from "./MightyMikeItemSelectLabel";

// Atom to track if item images should be shown globally for all items
export const ShowMightyMikeItemImages = atom(true);

export const MightyMikeItemMenu = memo(function MightyMikeItemMenu({
  itemData,
  setItemData,
}: {
  itemData: ItemData;
  setItemData: Updater<ItemData>;
  headerData: HeaderData;
  setHeaderData: Updater<HeaderData>;
}) {
  const globals = useAtomValue(Globals);
  const [selectedItem, setSelectedItem] = useAtom(SelectedItem);
  const customSelection = useAtomValue(SelectedCustomPlacementAtom);
  const currentScene = useAtomValue(CurrentScene);

  const itemValues = useMemo(() => getMightyMikeItemValues(globals), [globals]);
  const items = itemData.Itms?.[1000]?.obj;
  const itemEntries = useMemo(() => getItemSelectionEntries(items ?? [], globals), [items, globals]);

  const selectedItemData = getSelectedMightyMikeItem(itemData, selectedItem);
  const itemParams = getSelectedItemParams(globals, selectedItemData?.type, { scene: currentScene, values: selectedItemData ?? undefined });

  if (itemData.Itms === undefined) return null;
  if (ENABLE_SCRIPTS && customSelection !== null) return <CustomObjectItemPicker />;

  const itemSelection = itemEntries.length > 0 && (
    <MapSelection label="Placed item" selected={selectedItem} onSelect={setSelectedItem} entries={itemEntries} />
  );

  if (selectedItemData === null || selectedItemData === undefined) {
    return (
      <div className="flex min-h-full flex-col gap-2">
        {itemSelection}
        <ItemImagesToggle />
        <AddItemMenu hasItems={itemEntries.length > 0} />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col gap-2">
      {itemSelection}
      <PointCoordinateFields
        legend="Item position"
        name="Item"
        x={selectedItemData.x}
        z={selectedItemData.z}
        onChange={(axis, value) => setItemData((draft) => updateSelectedMightyMikeItemPosition(draft, selectedItem, axis, value))}
      />
      <Select
        value={selectedItemData.type.toString()}
        onValueChange={(next) => {
          setItemData((draft) => {
            updateSelectedItemType(draft, selectedItem, Number.parseInt(next, 10), globals, { scene: currentScene });
          });
        }}
      >
        <SelectTrigger aria-label="Item type">
          <SelectValue placeholder="Select an item" />
        </SelectTrigger>
        <SelectContent>
          {itemValues.map((key) => (
            <SelectItem key={key} className="text-white" value={key.toString()}>
              <MightyMikeItemSelectLabel itemType={key} scene={currentScene} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="grid grid-cols-2 gap-2">
        {itemParameterFields.map(({ index: i, key: paramKey }) => {
          const param = itemParams?.[paramKey] ?? "Unknown";
          const citations = param && typeof param !== "string" ? param : undefined;
          return (
            <div key={paramKey} className="flex flex-col gap-2 rounded border border-gray-700 bg-gray-900/30 p-2">
              <ParamTooltip
                label={<span>{getParamLabel(i, param)}</span>}
                tooltip={getParamTooltip(param)}
                defaultCitation={citations?.defaultCitation}
                additionalCitations={citations?.additionalCitations}
              />
              <ParameterField
                key={`${selectedItem}:${selectedItemData.type}:${paramKey}`}
                paramIndex={i}
                param={param}
                value={selectedItemData[paramKey]}
                onValueChange={(v) => {
                  setItemData((draft) => {
                    updateSelectedItemParam(draft, selectedItem, paramKey, v, globals, { scene: currentScene });
                  });
                }}
              />
            </div>
          );
        })}
      </div>

      <MapItemScriptSection
        selectionLabel={getItemName(globals, selectedItemData.type)}
        signature={{
          itemType: selectedItemData.type,
          position: { x: selectedItemData.x, y: selectedItemData.z },
          params: [selectedItemData.p0, selectedItemData.p1, selectedItemData.p2, selectedItemData.p3],
          sceneName: currentScene,
        }}
      />

      <Button
        size="sm"
        variant="destructive"
        disabled={selectedItem === undefined}
        onClick={() => {
          if (selectedItem === undefined) return;
          setItemData((draft) => {
            deleteSelectedMightyMikeItem(draft, selectedItem);
          });
          setSelectedItem(undefined);
        }}
      >
        Delete Item
      </Button>
    </div>
  );
});

function ItemImagesToggle() {
  const [showItemImages, setShowItemImages] = useAtom(ShowMightyMikeItemImages);
  return (
    <Toggle pressed={showItemImages} onClick={() => setShowItemImages(!showItemImages)} className="w-full">
      {showItemImages ? <ImageIcon className="h-4 w-4" /> : <ImageOff className="h-4 w-4" />}
      {showItemImages ? "Item Images On" : "Item Images Off"}
    </Toggle>
  );
}

function AddItemMenu({ hasItems }: { hasItems: boolean }) {
  const [clickToAddItem, setClickToAddItem] = useAtom(ClickToAddItem);
  const globals = useAtomValue(Globals);
  const currentScene = useAtomValue(CurrentScene);
  const customToPlace = useAtomValue(CustomObjectToPlaceAtom);
  const itemValues = useMemo(() => getMightyMikeItemValues(globals), [globals]);

  return (
    <>
      <ItemPlacementPicker
        itemValues={itemValues}
        renderNativeItem={(itemType) => <MightyMikeItemSelectLabel itemType={itemType} scene={currentScene} />}
      />
      {clickToAddItem === undefined && (!ENABLE_SCRIPTS || customToPlace === null) && (
        <EmptyDataPrompt
          title={hasItems ? "No Item Selected" : "No Items"}
          description={
            hasItems
              ? "Select an item on the canvas or add another one."
              : "This level doesn't have any items yet. Add your first item to get started."
          }
          buttonText={hasItems ? "Add More Items" : "Add First Item"}
          onInitialize={() => setClickToAddItem(0)}
          fillHeight
        />
      )}
    </>
  );
}

import {
  HeaderData,
  ItemData,
  TerrainData,
} from "@/python/structSpecs/LevelTypes";
import { Layer, Rect } from "react-konva";
import { Updater } from "use-immer";
import { Item } from "./items/Item";
import { memo, useMemo, useEffect } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { itemFilterStateAtom } from "@/data/items/itemFilterAtoms";
import { isItemVisible } from "@/data/items/itemFilterUtils";
import { ActiveHoverTag } from "@/data/globals/hoverTagAtom";
import { SelectedItem } from "@/data/items/itemAtoms";
import { Game, Globals } from "@/data/globals/globals";
import { LevelNumber } from "@/data/globals/levelNumber";
import { useFeatureFlags } from "@/config/useFeatureFlags";
import { useItemModelFootprints } from "./items/useItemModelFootprints";
import { getMetadataResource } from "./metadata/metadataResource";

export const Items = memo(
  ({
    headerData,
    terrainData,
    itemData,
    setItemData,
  }: {
    headerData: HeaderData;
    terrainData: TerrainData;
    itemData: ItemData;
    setItemData: Updater<ItemData>;
  }) => {
    const filterState = useAtomValue(itemFilterStateAtom);
    const setActiveHoverTag = useSetAtom(ActiveHoverTag);
    const selectedItem = useAtomValue(SelectedItem);
    const globals = useAtomValue(Globals);
    const levelNum = useAtomValue(LevelNumber);
    const { itemModelFootprints, levelMetadata } = useFeatureFlags();
    const footprintMetadata = useMemo(
      () => itemModelFootprints && levelMetadata && globals.GAME_TYPE === Game.BUGDOM_2
        ? getMetadataResource(terrainData, globals.GAME_TYPE)?.properties
        : undefined,
      [globals.GAME_TYPE, itemModelFootprints, levelMetadata, terrainData],
    );

    // Clear the hover tag when this layer unmounts (e.g. view switch).
    useEffect(() => {
      return () => setActiveHoverTag(null);
    }, [setActiveHoverTag]);
    // Compute which item indices should be visible based on filter
    const visibleItemIndices = useMemo(() => {
      if (!itemData.Itms) return [];

      const items = itemData.Itms[1000].obj;
      const indices: number[] = [];

      for (let idx = 0; idx < items.length; idx++) {
        const item = items[idx];
        if (item && isItemVisible(item.type, filterState)) {
          indices.push(idx);
        }
      }

      return indices;
    }, [itemData.Itms, filterState]);

    const footprints = useItemModelFootprints(
      itemModelFootprints,
      itemData.Itms?.[1000]?.obj,
      visibleItemIndices,
      globals,
      levelNum,
      footprintMetadata,
    );

    if (!itemData.Itms) return <></>;

    return (
      <Layer>
        <Rect />
        {visibleItemIndices.map((itemIdx) => (
          <Item
            key={itemIdx}
            headerData={headerData}
            terrainData={terrainData}
            item={itemData.Itms[1000].obj[itemIdx]}
            setItemData={setItemData}
            itemIdx={itemIdx}
            selected={selectedItem === itemIdx}
            anchorAtItem={itemModelFootprints}
            footprint={footprints.get(itemIdx)}
            onHoverChange={setActiveHoverTag}
          />
        ))}
      </Layer>
    );
  },
);

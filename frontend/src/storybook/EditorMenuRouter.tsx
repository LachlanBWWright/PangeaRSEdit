import { useAtomValue } from "jotai";
import type { Updater } from "use-immer";
import type { FenceData, HeaderData, ItemData, LiquidData, SplineData, TerrainData } from "@/python/structSpecs/LevelTypes";
import { Game } from "@/data/globals/globals";
import { ActiveView } from "@/data/globals/activeViewAtom";
import { SelectedTile } from "@/data/supertiles/supertileAtoms";
import { View } from "@/editor/viewEnum";
import { LevelMetadataMenu } from "@/editor/subviews/metadata/LevelMetadataMenu";
import { FenceMenu } from "@/editor/subviews/fences/FenceMenu";
import { ItemMenu } from "@/editor/subviews/items/ItemMenu";
import { MightyMikeItemMenu } from "@/editor/subviews/items/MightyMikeItemMenu";
import { WaterMenu } from "@/editor/subviews/water/WaterMenu";
import { SplineMenu } from "@/editor/subviews/splines/SplineMenu";
import { ScriptsMenu } from "@/editor/subviews/scripts/ScriptsMenu";
import { StandardTilesMenu } from "@/editor/gameViews/StandardTilesMenu";
import { OttoMaticTilesMenu } from "@/editor/gameViews/OttoMaticTilesMenu";
import { IndividualTilesMenu } from "@/editor/gameViews/IndividualTilesMenu";
import { SupertileMenu } from "@/editor/subviews/supertiles/SupertilesMenu";
import { BugdomTileMenu } from "@/editor/subviews/bugdom/BugdomTileMenu";
import { BugdomTerrainMenu } from "@/editor/subviews/bugdom/BugdomTerrainMenu";
import { BugdomMetadataMenu } from "@/editor/subviews/bugdom/BugdomMetadataMenu";
import { NanosaurCollisionPathMenu } from "@/editor/subviews/tiles/NanosaurCollisionPathMenu";
import { MightyMikeTileMenu } from "@/editor/subviews/mightymike/MightyMikeTileMenu";
import { MightyMikeTilesetDataPanel } from "@/editor/subviews/mightymike/MightyMikeTilesetDataPanel";
import { EmptyFencePrompt, EmptyItemPrompt, EmptySplinePrompt, EmptyWaterPrompt } from "@/editor/subviews/EmptyDataPrompts";
import { createEmptyFenceData, createEmptyItemData, createEmptyLiquidData, createEmptySplineData } from "@/editor/utils/dataInitializers";
import { createNonNullUpdater } from "@/editor/utils/editorViewUtils";

export interface EditorMenuData {
  readonly game: Game;
  readonly headerData: HeaderData;
  readonly setHeaderData: Updater<HeaderData>;
  readonly terrainData: TerrainData;
  readonly setTerrainData: Updater<TerrainData>;
  readonly mapImages: HTMLCanvasElement[];
  readonly setMapImages: (newCanvases: HTMLCanvasElement[]) => void;
  readonly itemData: ItemData | null;
  readonly setItemData: Updater<ItemData | null>;
  readonly liquidData: LiquidData | null;
  readonly setLiquidData: Updater<LiquidData | null>;
  readonly fenceData: FenceData | null;
  readonly setFenceData: Updater<FenceData | null>;
  readonly splineData: SplineData | null;
  readonly setSplineData: Updater<SplineData | null>;
}

const applyLevelScale = () => undefined;

function ItemsTab({ data }: { data: EditorMenuData }) {
  if (!data.itemData) return <EmptyItemPrompt onInitialize={() => data.setItemData(createEmptyItemData())} />;
  const Menu = data.game === Game.MIGHTY_MIKE ? MightyMikeItemMenu : ItemMenu;
  return <Menu itemData={data.itemData} setItemData={createNonNullUpdater(data.setItemData)} headerData={data.headerData} setHeaderData={data.setHeaderData} />;
}

function FencesTab({ data }: { data: EditorMenuData }) {
  if (!data.fenceData) return <EmptyFencePrompt onInitialize={() => data.setFenceData(createEmptyFenceData())} />;
  return <FenceMenu fenceData={data.fenceData} setFenceData={createNonNullUpdater(data.setFenceData)} />;
}

function WaterTab({ data }: { data: EditorMenuData }) {
  if (!data.liquidData) return <EmptyWaterPrompt onInitialize={() => data.setLiquidData(createEmptyLiquidData())} />;
  return <WaterMenu liquidData={data.liquidData} setLiquidData={createNonNullUpdater(data.setLiquidData)} />;
}

function SplinesTab({ data }: { data: EditorMenuData }) {
  if (!data.splineData) return <EmptySplinePrompt onInitialize={() => data.setSplineData(createEmptySplineData())} />;
  return <SplineMenu splineData={data.splineData} setSplineData={createNonNullUpdater(data.setSplineData)} headerData={data.headerData} setHeaderData={data.setHeaderData} />;
}

function ScriptsTab({ data }: { data: EditorMenuData }) {
  const hasFencesAndSplines = data.game !== Game.NANOSAUR && data.game !== Game.MIGHTY_MIKE;
  const hasLiquids = hasFencesAndSplines && data.game !== Game.BUGDOM;
  return (
    <ScriptsMenu
      headerData={data.headerData}
      itemData={data.itemData}
      liquidData={hasLiquids ? data.liquidData : null}
      fenceData={hasFencesAndSplines ? data.fenceData : null}
      splineData={hasFencesAndSplines ? data.splineData : null}
      terrainData={data.terrainData}
      mapImages={data.mapImages}
    />
  );
}

function MightyMikeTab({ view, data }: { view: View; data: EditorMenuData }) {
  const tileProps = { headerData: data.headerData, terrainData: data.terrainData, setTerrainData: data.setTerrainData, mapImages: data.mapImages, setMapImages: data.setMapImages };
  if (view === View.supertiles) return <MightyMikeTileMenu mode="visual" {...tileProps} />;
  if (view === View.tiles) return <MightyMikeTileMenu mode="behavior" {...tileProps} />;
  return <MightyMikeTilesetDataPanel terrainData={data.terrainData} setTerrainData={data.setTerrainData} mapImages={data.mapImages} />;
}

function IndividualTileGameTab({ view, data, selectedTile }: { view: View; data: EditorMenuData; selectedTile: number }) {
  if (view === View.tiles && data.game === Game.BUGDOM) {
    return <BugdomTerrainMenu headerData={data.headerData} setHeaderData={data.setHeaderData} terrainData={data.terrainData} />;
  }
  if (view === View.tiles) {
    return <IndividualTilesMenu headerData={data.headerData} setHeaderData={data.setHeaderData} terrainData={data.terrainData} />;
  }
  if (view === View.supertiles) {
    return (
      <BugdomTileMenu
        key={data.game === Game.BUGDOM ? selectedTile : undefined}
        headerData={data.headerData}
        setHeaderData={data.setHeaderData}
        terrainData={data.terrainData}
        setTerrainData={data.setTerrainData}
        mapImages={data.mapImages}
        setMapImages={data.setMapImages}
      />
    );
  }
  if (view === View.vertexColors) return <BugdomMetadataMenu headerData={data.headerData} onApplyLevelScale={applyLevelScale} />;
  return <NanosaurCollisionPathMenu terrainData={data.terrainData} />;
}

function SupertileGridTab({ view, data }: { view: View; data: EditorMenuData }) {
  if (view === View.tiles && data.game === Game.OTTO_MATIC) {
    return <OttoMaticTilesMenu headerData={data.headerData} setHeaderData={data.setHeaderData} />;
  }
  if (view === View.tiles) {
    return <StandardTilesMenu headerData={data.headerData} setHeaderData={data.setHeaderData} terrainData={data.terrainData} />;
  }
  return (
    <SupertileMenu
      headerData={data.headerData}
      setHeaderData={data.setHeaderData}
      terrainData={data.terrainData}
      setTerrainData={data.setTerrainData}
      mapImages={data.mapImages}
      setMapImages={data.setMapImages}
      itemData={data.itemData}
      fenceData={data.fenceData}
      splineData={data.splineData}
      liquidData={data.liquidData}
      onApplyLevelScale={applyLevelScale}
    />
  );
}

/**
 * Mirrors the per-game `MenuSection` routing in `editor/gameViews/*EditorView.tsx`
 * so stories mount the production menus without the Konva/Three canvas below them.
 */
export function EditorMenuRouter({ data }: { data: EditorMenuData }) {
  const view = useAtomValue(ActiveView);
  const selectedTile = useAtomValue(SelectedTile);

  if (view === View.metadata) return <LevelMetadataMenu terrainData={data.terrainData} setTerrainData={data.setTerrainData} />;
  if (view === View.items) return <ItemsTab data={data} />;
  if (view === View.scripts) return <ScriptsTab data={data} />;
  if (view === View.fences) return <FencesTab data={data} />;
  if (view === View.water) return <WaterTab data={data} />;
  if (view === View.splines) return <SplinesTab data={data} />;
  if (data.game === Game.MIGHTY_MIKE) return <MightyMikeTab view={view} data={data} />;
  if (data.game === Game.BUGDOM || data.game === Game.NANOSAUR) {
    return <IndividualTileGameTab view={view} data={data} selectedTile={selectedTile} />;
  }
  return <SupertileGridTab view={view} data={data} />;
}

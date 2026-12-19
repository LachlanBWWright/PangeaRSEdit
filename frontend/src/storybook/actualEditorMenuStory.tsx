import { useEffect, useState } from "react";
import { Provider, createStore, useAtomValue } from "jotai";
import { useImmer } from "use-immer";
import type { HeaderData, ItemData, LiquidData, FenceData, SplineData, TerrainData } from "@/python/structSpecs/LevelTypes";
import { Game, Globals } from "@/data/globals/globals";
import { ActiveView } from "@/data/globals/activeViewAtom";
import { LevelNumber } from "@/data/globals/levelNumber";
import { CanvasView, CanvasViewMode } from "@/data/canvasView/canvasViewAtoms";
import type { AtomicLevelData } from "@/data/utils/levelDataUtils";
import { openFile } from "@/editor/loadLogic/openFile";
import { View } from "@/editor/viewEnum";
import { MenuSection } from "@/editor/gameViews/MenuSection";
import { EditorCanvasFrame, EditorWorkspace, editorViewHasCanvas } from "@/editor/gameViews/EditorWorkspaceLayout";
import { StandardEditorToolbar } from "@/editor/toolbars/StandardEditorToolbar";
import { Bugdom1EditorToolbar } from "@/editor/toolbars/Bugdom1EditorToolbar";
import { Nanosaur1EditorToolbar } from "@/editor/toolbars/Nanosaur1EditorToolbar";
import { MightyMikeEditorToolbar } from "@/editor/toolbars/MightyMikeEditorToolbar";
import { getFeatureFlags, setFeatureFlags } from "@/config/featureFlags";
import { TooltipProvider } from "@/components/ui/tooltip";
import { EDITOR_MENUS, GLOBALS_BY_GAME, findEditorMenuConfig, type GameMenuConfig } from "./editorMenuStoryConfig";
import { applyEditorMenuSelection, type EditorMenuDataKind, type EditorMenuSelection } from "./editorMenuStorySelection";
import { EditorMenuRouter } from "./EditorMenuRouter";

export { EDITOR_MENUS, type GameMenuConfig };
export type { EditorMenuSelection, EditorMenuDataKind };

const EMPTY_LIQUID_DATA: LiquidData = {
  Liqd: { 1000: { name: "Water List", obj: [], order: 0 } },
};
const EMPTY_FENCE_DATA: FenceData = {
  Fenc: { 1000: { name: "Fence List", obj: [], order: 0 } },
  FnNb: {},
};
const EMPTY_SPLINE_DATA: SplineData = {
  Spln: { 1000: { name: "Spline List", obj: [], order: 0 } },
  SpNb: {},
  SpPt: {},
  SpIt: {},
};

interface EditorStoryLevel {
  readonly headerData: HeaderData;
  readonly terrainData: TerrainData;
  readonly itemData: ItemData | null;
  readonly liquidData: LiquidData | null;
  readonly fenceData: FenceData | null;
  readonly splineData: SplineData | null;
}

function createStoryStore(config: GameMenuConfig, initialView?: View, levelNumber = 1) {
  const store = createStore();
  store.set(Globals, GLOBALS_BY_GAME[config.game]);
  store.set(ActiveView, initialView ?? config.tabs[0]?.view ?? View.items);
  store.set(LevelNumber, levelNumber);
  store.set(CanvasViewMode, CanvasView.TWO_D);
  return store;
}

/**
 * Loaded levels keep absent optional resources visible as `null` only when a
 * story asks for them, so the production "initialize data" prompts can be
 * exercised; otherwise absent resources become empty lists.
 */
function toStoryLevel(level: AtomicLevelData, missingData: readonly EditorMenuDataKind[]): EditorStoryLevel | null {
  if (!level.headerData || !level.terrainData) return null;
  const isMissing = (kind: EditorMenuDataKind) => missingData.includes(kind);
  return {
    headerData: level.headerData,
    terrainData: level.terrainData,
    itemData: isMissing("items") ? null : level.itemData,
    liquidData: isMissing("water") ? null : level.liquidData ?? EMPTY_LIQUID_DATA,
    fenceData: isMissing("fences") ? null : level.fenceData ?? EMPTY_FENCE_DATA,
    splineData: isMissing("splines") ? null : level.splineData ?? EMPTY_SPLINE_DATA,
  };
}

function EditorToolbar({ config, hasSupertiles }: { config: GameMenuConfig; hasSupertiles: boolean }) {
  if (config.game === Game.BUGDOM) return <Bugdom1EditorToolbar compact />;
  if (config.game === Game.NANOSAUR) return <Nanosaur1EditorToolbar compact />;
  if (config.game === Game.MIGHTY_MIKE) return <MightyMikeEditorToolbar compact />;
  return <StandardEditorToolbar compact terrainHasSTgd={hasSupertiles} />;
}

function selectedTabLabel(config: GameMenuConfig, view: View): string {
  if (view === View.metadata) return "Metadata";
  return config.tabs.find((tab) => tab.view === view)?.label ?? "";
}

function EditorMenuPanel({
  config,
  level,
  initialMapImages,
}: {
  config: GameMenuConfig;
  level: EditorStoryLevel;
  initialMapImages: HTMLCanvasElement[];
}) {
  const [headerData, setHeaderData] = useImmer(level.headerData);
  const [terrainData, setTerrainData] = useImmer<TerrainData>(level.terrainData);
  const [itemData, setItemData] = useImmer<ItemData | null>(level.itemData);
  const [liquidData, setLiquidData] = useImmer<LiquidData | null>(level.liquidData);
  const [fenceData, setFenceData] = useImmer<FenceData | null>(level.fenceData);
  const [splineData, setSplineData] = useImmer<SplineData | null>(level.splineData);
  const [mapImages, setMapImages] = useState(initialMapImages);
  const view = useAtomValue(ActiveView);
  const data = { game: config.game, headerData, setHeaderData, terrainData, setTerrainData, mapImages, setMapImages, itemData, setItemData, liquidData, setLiquidData, fenceData, setFenceData, splineData, setSplineData };

  return (
    <div data-storybook-editor-menu data-editor-game={config.name} data-editor-tab={selectedTabLabel(config, view)}>
      {/* A fixed viewport height lets the canvas frame flex the way it does inside the app shell. */}
      <div className="flex h-[760px] min-w-0 flex-col">
        <div data-editor-menu-toolbar className="min-w-0 border-b border-gray-700 p-2"><EditorToolbar config={config} hasSupertiles={Boolean(terrainData.STgd)} /></div>
        <EditorWorkspace>
          <MenuSection key={view} fullHeight={!editorViewHasCanvas(view)}>
            <EditorMenuRouter data={data} />
          </MenuSection>
          <EditorCanvasFrame view={view} />
        </EditorWorkspace>
      </div>
    </div>
  );
}

interface StoryPanelProps {
  readonly config: GameMenuConfig;
  readonly initialView?: View;
  readonly levelNumber?: number;
  readonly levelUrl?: string;
  readonly selection?: EditorMenuSelection;
  readonly missingData: readonly EditorMenuDataKind[];
}

function StoryPanel({ config, initialView, levelNumber, levelUrl, selection, missingData }: StoryPanelProps) {
  const [store] = useState(() => createStoryStore(config, initialView, levelNumber));
  const [level, setLevel] = useState<EditorStoryLevel | null>(null);
  const [mapImages, setMapImages] = useState<HTMLCanvasElement[]>([]);

  useEffect(() => {
    void openFile({
      url: levelUrl ?? config.levelUrl,
      gameType: GLOBALS_BY_GAME[config.game],
      setGlobals: (globals) => store.set(Globals, globals),
      setMapFile: () => undefined,
      setMapImagesFile: () => undefined,
      setMapImages,
      setData: (nextLevel) => {
        applyEditorMenuSelection(store, nextLevel, selection);
        setLevel(toStoryLevel(nextLevel, missingData));
      },
    });
  }, [config, levelUrl, missingData, selection, store]);

  if (!level || mapImages.length === 0) {
    return <p data-editor-menu-loading>Loading {config.name} level…</p>;
  }

  return (
    <TooltipProvider>
      <Provider store={store}>
        <EditorMenuPanel config={config} level={level} initialMapImages={mapImages} />
      </Provider>
    </TooltipProvider>
  );
}

export function enableStoryScripting(): void {
  const flags = getFeatureFlags();
  setFeatureFlags({ ...flags, scripting: true });
}

const NO_MISSING_DATA: readonly EditorMenuDataKind[] = [];

export interface GameEditorStoryProps {
  readonly game: Game;
  readonly view?: View;
  readonly levelNumber?: number;
  /** Bundled level to open instead of the game's default story level. */
  readonly levelUrl?: string;
  /** Canvas selection the editor starts with; defaults to the first placed item. */
  readonly selection?: EditorMenuSelection;
  /** Optional level resources to treat as absent from the level file. */
  readonly missingData?: readonly EditorMenuDataKind[];
}

export function GameEditorStory({ game, view, levelNumber, levelUrl, selection, missingData = NO_MISSING_DATA }: GameEditorStoryProps) {
  const config = findEditorMenuConfig(game);
  return config ? (
    <StoryPanel config={config} initialView={view} levelNumber={levelNumber} levelUrl={levelUrl} selection={selection} missingData={missingData} />
  ) : null;
}

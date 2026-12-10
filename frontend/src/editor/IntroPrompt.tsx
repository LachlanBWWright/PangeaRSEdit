import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { zipSync } from "fflate";
import {
  HeaderData,
  ItemData,
  LiquidData,
  FenceData,
  SplineData,
  TerrainData,
  type LevelData,
} from "@/python/structSpecs/LevelTypes";
import { UploadPrompt } from "./UploadPrompt";
import { useEngineTerrainExport, useEngineTerrainPreview } from "@/engine/useEngineTerrainExport";
import type { EnginePackage } from "@/engine/enginePackage";
import { Updater, useImmer } from "use-immer";
import {
  Globals,
  DataType,
  Game,
  type GlobalsInterface,
} from "../data/globals/globals";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { downloadEditorContext } from "@/utils/editorContext";
import { BlockHistoryUpdate } from "../data/globals/history";
import { toast } from "sonner";
import { getFeatureFlags } from "@/config/featureFlags";
import { validateLevelPlayability } from "@/validation/levelPlayability";
import { getLevelLaunchIssues, getLevelObjectiveIssues, usesTerrainPlayerStart } from "@/validation/levelObjectives";
import { errorSchema } from "@/schemas/common";
import {
  AtomicLevelData,
  splitLevelData,
  combineLevelData,
} from "../data/utils/levelDataUtils";
import { createBlankLevel, getDefaultDimensions } from "@/data/levelTemplates";
import { SafeItemTypes, SafeSplineItemTypes } from "../data/items/itemAtoms";
import { extractSafeItemTypes } from "../data/items/extractSafeItemTypes";
import type { TunnelData } from "@/data/tunnelParser/types";
import { prepareDownloadData } from "./utils/introPromptUtils";
import { createBlankMapImagesForGame } from "./IntroPrompt/canvasUtils";
import { NewMapConfirmDialog } from "./IntroPrompt/NewMapConfirmDialog";
import { LevelToolbarIdentity } from "./IntroPrompt/LevelToolbarIdentity";
import { useLevelSaveStatus } from "./IntroPrompt/useLevelSaveStatus";
import { TestGameDialog } from "./TestGameDialog";
import { LevelActionMenu } from "./LevelActionMenu";
import {
  GAME_PORT_CONFIGS,
  inferPreviewLevelFromFilename,
} from "./utils/gamePortConfig";
import { MIGHTY_MIKE_LEVELS } from "./utils/mightyMikeLevelNumbers";
import {
  buildPreviewTerrainBlobs,
  saveMap as saveLevelFiles,
} from "@/data/saveMap/saveMap";
import { serializeDownloadWithWorker } from "@/data/level-io/levelIoWorkerClient";
import { snapshotCanvasImages } from "@/data/level-io/terrainImageSnapshots";
import {
  editorNavbarActionsAtom,
  editorNavbarLeftAtom,
  editorNavbarOpenAtom,
} from "@/data/globals/editorNavbarAtoms";
import { createSavedLevel } from "@/api/savedLevelsApi";
import { getMe } from "@/api/authApi";
import { getGoogleSignInUrl } from "@/api/authApi";
import { currentAuthUserAtom } from "@/data/globals/authState";
import { LevelNumber } from "@/data/globals/levelNumber";
import type { PreviewVfsFile } from "./utils/gamePreviewRuntimeTypes";
import {
  buildPreviewScriptFilesAsync,
  buildScriptPackageFilesAsync,
  buildScriptPackageZipAsync,
  createScriptWorkspaceContext,
  ensureScriptWorkspace,
  getScriptWorkspaceId,
  importScriptPackageZipAsync,
  replaceScriptWorkspace,
  retargetScriptWorkspace,
  scriptWorkspaceStoreAtom,
} from "./subviews/scripts/scriptWorkspaceState";
import { summarizeScriptWorkspace } from "./subviews/scripts/scriptWorkspaceSelectors";
import { createScriptItemDemoWorkspace } from "./subviews/scripts/scriptItemDemoLevel";
import { useScriptingSampleLevel } from "./useScriptingSampleLevel";
import { knownBaseLevel, nativeLevelNumber } from "./utils/previewLevelNumbers";
import { useDesktopLevel } from "@/platform/desktop/useDesktopLevel";
import { desktopBridge } from "@/platform/desktop/client";
import { desktopLevelIdAtom, desktopProjectAtom } from "@/platform/desktop/projectState";
import { useEditorDocumentHistory } from "./IntroPrompt/useEditorDocumentHistory";

const EditorView = lazy(() => import("./EditorView").then((module) => ({ default: module.EditorView })));
const EngineTerrainPreviewDialog = lazy(() => import("@/engine/EngineTerrainPreviewDialog").then((module) => ({ default: module.EngineTerrainPreviewDialog })));
const TunnelEditor = lazy(() => import("./tunnel/TunnelEditor").then((module) => ({ default: module.TunnelEditor })));

function getCanonicalMightyMikeFilename(fileName: string): string {
  const match = MIGHTY_MIKE_LEVELS.find(
    (level) => level.terrainFile.toLowerCase() === fileName.toLowerCase(),
  );
  return match?.terrainFile ?? fileName;
}

function downloadArchive(bytes: Uint8Array, fileName: string): void {
  const stableBytes = Uint8Array.from(bytes);
  const blob = new Blob([stableBytes], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export interface DataHistory {
  items: readonly AtomicLevelData[];
  index: number;
}

export function IntroPrompt() {
  const boundProject = useAtomValue(desktopProjectAtom);
  const boundLevelId = useAtomValue(desktopLevelIdAtom);
  const setBoundLevelId = useSetAtom(desktopLevelIdAtom);
  const boundBaseLevel = boundProject?.manifest.levels.find((level) => level.id === boundLevelId)?.baseLevel;
  const globals = useAtomValue(Globals);
  const authUser = useAtomValue(currentAuthUserAtom);
  const setGlobals = useSetAtom(Globals);
  const setLevelNumber = useSetAtom(LevelNumber);
  const setEditorNavbarOpen = useSetAtom(editorNavbarOpenAtom);
  const setEditorNavbarLeft = useSetAtom(editorNavbarLeftAtom);
  const setEditorNavbarActions = useSetAtom(editorNavbarActionsAtom);
  const [scriptWorkspaceStore, setScriptWorkspaceStore] = useAtom(
    scriptWorkspaceStoreAtom,
  );

  // Atomic data types instead of monolithic data
  const [headerData, setHeaderData] = useImmer<HeaderData | null>(null);
  const [itemData, setItemData] = useImmer<ItemData | null>(null);
  const [liquidData, setLiquidData] = useImmer<LiquidData | null>(null);
  const [fenceData, setFenceData] = useImmer<FenceData | null>(null);
  const [splineData, setSplineData] = useImmer<SplineData | null>(null);
  const [terrainData, setTerrainData] = useImmer<TerrainData | null>(null);

  // Tunnel data for Bugdom 2 tunnel levels
  const [tunnelData, setTunnelData] = useState<TunnelData | null>(null);
  const [tunnelFileName, setTunnelFileName] = useState<string>("");
  const [tunnelLevelKind, setTunnelLevelKind] = useState<"plumbing" | "gutter">("plumbing");
  const canSaveToCloud = authUser !== null;

  // Safe item types tracking
  const setSafeItemTypes = useSetAtom(SafeItemTypes);
  const setSafeSplineItemTypes = useSetAtom(SafeSplineItemTypes);

  const setBlockHistoryUpdate = useSetAtom(BlockHistoryUpdate);

  const [mapFile, setMapFile] = useState<undefined | File>(undefined);
  const [engineTerrainPreview, setEngineTerrainPreview] = useState<EnginePackage | null>(null);
  const [mapImagesFile, setMapImagesFile] = useState<undefined | File>(
    undefined,
  );
  const [mapImages, setMapImages] = useState<HTMLCanvasElement[] | undefined>(
    undefined,
  );
  const [processed, setProcessed] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const previewLevelData = useRef<{ data: LevelData; metadataEnabled: boolean } | null>(null);
  const [previewFromMainMenu, setPreviewFromMainMenu] = useState(false);
  const [newMapConfirmOpen, setNewMapConfirmOpen] = useState(false);
  const [previewLevelNumber, setPreviewLevelNumber] = useState(0);
  const [terrainDataBytes, setTerrainDataBytes] = useState<
    Uint8Array | null | undefined
  >(undefined);
  const [terrainRsrcBytes, setTerrainRsrcBytes] = useState<
    Uint8Array | null | undefined
  >(undefined);
  const [terrainTextureBytes, setTerrainTextureBytes] = useState<
    Uint8Array | null | undefined
  >(undefined);
  const [previewCustomFiles, setPreviewCustomFiles] = useState<
    readonly PreviewVfsFile[] | undefined
  >(undefined);

  const previewScriptContext = useMemo(
    () => createScriptWorkspaceContext(globals, nativeLevelNumber(globals.GAME_TYPE, previewLevelNumber)),
    [globals, previewLevelNumber],
  );
  const currentScriptContext = useMemo(
    () => createScriptWorkspaceContext(globals, null),
    [globals],
  );
  const scriptWorkspace = useMemo(
    () => ensureScriptWorkspace(scriptWorkspaceStore, previewScriptContext),
    [previewScriptContext, scriptWorkspaceStore],
  );
  const scriptSummary = useMemo(
    () => summarizeScriptWorkspace(scriptWorkspace),
    [scriptWorkspace],
  );
  // Helper to get current atomic data
  const getCurrentAtomicData = useCallback((): AtomicLevelData => {
    return {
      headerData,
      itemData,
      liquidData,
      fenceData,
      splineData,
      terrainData,
    };
  }, [headerData, itemData, liquidData, fenceData, splineData, terrainData]);
  const { hasUnsavedChanges, markDataSaved, markImagesSaved, resetSavedLevel } =
    useLevelSaveStatus(getCurrentAtomicData(), mapImages);

  // Helper to set all atomic data from AtomicLevelData
  const setAllAtomicData = useCallback(
    (atomicData: AtomicLevelData) => {
      setHeaderData(atomicData.headerData);
      setItemData(atomicData.itemData);
      setLiquidData(atomicData.liquidData);
      setFenceData(atomicData.fenceData);
      setSplineData(atomicData.splineData);
      setTerrainData(atomicData.terrainData);

      // Extract and store safe item types from the loaded level
      const levelData = {
        Hedr: atomicData.headerData,
        Itms: atomicData.itemData?.Itms,
        Spln: atomicData.splineData?.Spln,
        SpIt: atomicData.splineData?.SpIt,
      };

      const { itemTypes, splineItemTypes } = extractSafeItemTypes(levelData);

      // Update the atoms
      setSafeItemTypes(itemTypes);
      setSafeSplineItemTypes(splineItemTypes);
    },
    [
      setHeaderData,
      setItemData,
      setLiquidData,
      setFenceData,
      setSplineData,
      setTerrainData,
      setSafeItemTypes,
      setSafeSplineItemTypes,
    ],
  );

  const loadMapData = useCallback((data: AtomicLevelData) => {
    setAllAtomicData(data);
    markDataSaved(data);
  }, [setAllAtomicData, markDataSaved]);

  const loadMapImages = useCallback((images: HTMLCanvasElement[]) => {
    setMapImages(images);
    markImagesSaved(images);
  }, [markImagesSaved]);

  // Wrapper for header which EditorView expects non-null updates for
  const setHeaderDataNonNull: Updater<HeaderData> = useCallback(
    (updater) => {
      setHeaderData((current) => {
        if (!current) return current;
        return typeof updater === "function" ? updater(current) : updater;
      });
    },
    [setHeaderData],
  );

  const setTerrainDataNonNull: Updater<TerrainData> = useCallback(
    (updater) => {
      setTerrainData((current) => {
        if (!current) return current;
        return typeof updater === "function" ? updater(current) : updater;
      });
    },
    [setTerrainData],
  );

  const desktopInput = useMemo(() => mapFile && mapImages && headerData && terrainData ? {
    globals, data: getCurrentAtomicData(), mapImages, mapFile,
    workspace: scriptWorkspace, baseLevel: previewLevelNumber,
  } : null, [globals, getCurrentAtomicData, mapFile, mapImages, headerData, terrainData, scriptWorkspace, previewLevelNumber]);
  const clearDesktopLevel = useCallback(() => {
    setMapFile(undefined); setMapImages(undefined); setMapImagesFile(undefined);
    setAllAtomicData(splitLevelData(null));
  }, [setAllAtomicData]);
  const { test: testDesktopLevel, play: playDesktopGame } = useDesktopLevel({ input: desktopInput,
    handlers: { setGlobals, setMapFile, setMapImagesFile, setMapImages, setData: setAllAtomicData },
    setBaseLevel: setPreviewLevelNumber, setScriptStore: setScriptWorkspaceStore, clearLevel: clearDesktopLevel });
  const scriptingSamples = useScriptingSampleLevel({ setGlobals, setMapFile, setMapImagesFile, setMapImages, setData: setAllAtomicData }, setScriptWorkspaceStore, setPreviewLevelNumber);

  const historyData = useMemo(() => getCurrentAtomicData(), [getCurrentAtomicData]);
  const { dataHistory, undoData, redoData } = useEditorDocumentHistory({
    data: historyData, setData: setAllAtomicData, workspace: scriptWorkspace,
    context: previewScriptContext, file: mapFile, game: globals.GAME_TYPE, level: previewLevelNumber,
  });

  // When a terrain file is loaded, infer the level number from the filename
  // so the "Preview in Game" dialog opens at the correct level by default.
  // Fall back to the game's defaultLevel for games without filename inference
  // (e.g. Cro-Mag Rally uses 1-based track numbers, not 0).
  useEffect(() => {
    if (!mapFile) return;
    const portConfig = GAME_PORT_CONFIGS[globals.GAME_TYPE];
    const inferred = inferPreviewLevelFromFilename(
      globals.GAME_TYPE,
      mapFile.name,
    );
    const level = (desktopBridge() ? boundBaseLevel : undefined) ?? knownBaseLevel(mapFile) ?? inferred ?? portConfig?.defaultLevel ?? 0;
    Promise.resolve().then(() => setPreviewLevelNumber(level));
  }, [mapFile, globals.GAME_TYPE, boundBaseLevel]);

  useEffect(() => {
    if (!mapFile) {
      setLevelNumber(undefined);
      return;
    }

    setLevelNumber(previewLevelNumber);
    setScriptWorkspaceStore((currentStore) => {
      const previewWorkspaceId = getScriptWorkspaceId(previewScriptContext);
      if (currentStore[previewWorkspaceId]) {
        return currentStore;
      }

      const currentWorkspace =
        currentStore[getScriptWorkspaceId(currentScriptContext)];
      if (!currentWorkspace) {
        return currentStore;
      }

      return replaceScriptWorkspace(
        currentStore,
        retargetScriptWorkspace(currentWorkspace, previewScriptContext),
      );
    });
  }, [
    currentScriptContext,
    mapFile,
    previewLevelNumber,
    previewScriptContext,
    setLevelNumber,
    setScriptWorkspaceStore,
  ]);

  // Warn before unloading the tab when a level is loaded to prevent accidental data loss.
  useEffect(() => {
    if (!mapFile) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [mapFile]);

  const saveMap = useCallback(async () => {
    if (
      !mapFile ||
      (globals.DATA_TYPE !== DataType.RSRC_FORK &&
        globals.DATA_TYPE !== DataType.MIGHTY_MIKE &&
        !mapImagesFile)
    ) {
      console.error("Download failed: Map file or images file not loaded");
      toast.error("Download failed", {
        description:
          "Map file or images file not loaded. Please load a level first.",
      });
      return;
    }

    const saveToastId = "save-map";
    toast.loading("Processing map data...", { id: saveToastId });
    const snapshot = getCurrentAtomicData();
    const combinedDataResult = combineLevelData(snapshot);

    if (combinedDataResult.isErr()) {
      toast.error("Download failed", {
        id: saveToastId,
        description: combinedDataResult.error,
      });
      return;
    }

    const combinedData = prepareDownloadData(combinedDataResult.value, globals);
    await saveLevelFiles({
      mapFile,
      mapImagesFile,
      mapImages,
      data: combinedData,
      globals,
      mapDownloadName:
        globals.GAME_TYPE === Game.MIGHTY_MIKE
          ? getCanonicalMightyMikeFilename(mapFile.name)
          : mapFile.name,
      onProgress: ({ message, completed, total }) => {
        const description =
          completed && total ? `${message} (${completed}/${total})` : message;
        toast.loading("Processing map data...", {
          id: saveToastId,
          description,
        });
      },
      toast: ({ title, description }) => {
        if (title === "Map Downloaded!") {
          markDataSaved(snapshot);
          if (mapImages) markImagesSaved(mapImages);
          toast.success(title, { id: saveToastId, description });
          return;
        }
        toast.error(title, { id: saveToastId, description });
      },
    });
  }, [mapFile, mapImagesFile, mapImages, globals, getCurrentAtomicData, markDataSaved, markImagesSaved]);

  useEffect(() => {
    if (!processed) return;
    saveMap();
    Promise.resolve().then(() => setProcessed(false));
  }, [
    processed,
    headerData,
    itemData,
    liquidData,
    fenceData,
    splineData,
    terrainData,
    saveMap,
  ]);

  // Clear all state helper
  const clearAllState = useCallback(() => {
    if (desktopBridge()) setBoundLevelId(null);
    setMapFile(undefined);
    setAllAtomicData(splitLevelData(null));
    setMapImages(undefined);
    setMapImagesFile(undefined);
    setTunnelData(null);
    setTunnelFileName("");
    setTunnelLevelKind("plumbing");
    setLevelNumber(undefined);
    setPreviewCustomFiles(undefined);
    setTestDialogOpen(false);
    setTerrainDataBytes(undefined);
    setTerrainRsrcBytes(undefined);
    setTerrainTextureBytes(undefined);
  }, [setAllAtomicData, setLevelNumber, setBoundLevelId]);

  const handleCreateBlankLevel = useCallback(
    (gameType: GlobalsInterface, includePlayerStart = false) => {
      setGlobals(gameType);
      const dimensions = getDefaultDimensions(gameType.GAME_TYPE);
      const result = createBlankLevel(gameType.GAME_TYPE, {
        ...dimensions,
        includePlayerStart: includePlayerStart || Boolean(desktopBridge()),
      });
      if (result.isErr()) {
        toast.error("Failed to create blank level", {
          description: result.error,
        });
        return;
      }
      const blankLevel = result.value;
      resetSavedLevel();
      const blankAtomicData: AtomicLevelData = {
        headerData: blankLevel.headerData,
        itemData: blankLevel.itemData,
        fenceData: blankLevel.fenceData,
        splineData: blankLevel.splineData,
        liquidData: blankLevel.liquidData,
        terrainData: blankLevel.terrainData,
      };
      setAllAtomicData(blankAtomicData);
      const baseName = gameType.GAME_NAME.replace(/\s+/g, "");
      const fileExtension =
        gameType.DATA_TYPE === DataType.MIGHTY_MIKE ? "map" : "ter";
      const blankMapFile = new File([], `${baseName}.${fileExtension}`);
      setMapFile(blankMapFile);
      const imageExtension =
        gameType.DATA_TYPE === DataType.MIGHTY_MIKE ? "tileset" : "ter";
      const blankImagesFile = new File([], `${baseName}.${imageExtension}`);
      setMapImagesFile(blankImagesFile);
      const mapImagesArray = createBlankMapImagesForGame(
        gameType,
        blankLevel.headerData,
        blankLevel.terrainData,
      );
      setMapImages(mapImagesArray);
      setBlockHistoryUpdate(true);
      const portConfig = GAME_PORT_CONFIGS[gameType.GAME_TYPE];
      setPreviewLevelNumber(portConfig?.defaultLevel ?? 0);
    },
    [
      resetSavedLevel,
      setGlobals,
      setAllAtomicData,
      setBlockHistoryUpdate,
      setMapFile,
      setMapImages,
      setMapImagesFile,
    ],
  );

  const handleCreateScriptItemDemoLevel = useCallback(
    (gameType: GlobalsInterface) => {
      handleCreateBlankLevel(gameType, true);
      void createScriptItemDemoWorkspace(gameType).match(
        (workspace) => {
          setScriptWorkspaceStore((store) =>
            replaceScriptWorkspace(store, workspace),
          );
          toast.success("Script item demo level created");
        },
        (error) => toast.error("Could not create script item demo level", {
          description: error,
        }),
      );
    },
    [handleCreateBlankLevel, setScriptWorkspaceStore],
  );

  const buildOriginalCompatibleFiles = useCallback(async () => {
    const combinedDataResult = combineLevelData(getCurrentAtomicData());
    if (combinedDataResult.isErr()) {
      toast.error("Package build failed", {
        description: combinedDataResult.error,
      });
      return null;
    }

    const snapshotResult = snapshotCanvasImages(mapImages ?? []);
    if (snapshotResult.isErr()) {
      toast.error("Package build failed", {
        description: snapshotResult.error,
      });
      return null;
    }

    const serializeResult = await serializeDownloadWithWorker({
      globals,
      fileName: mapFile?.name ?? "current-level",
      mapImagesFileName: mapImagesFile?.name,
      levelData: prepareDownloadData(combinedDataResult.value, globals),
      mapImages: snapshotResult.value,
    });

    if (serializeResult.isErr()) {
      toast.error("Package build failed", {
        description: serializeResult.error.message,
      });
      return null;
    }

    return serializeResult.value.files.map((file) => ({
      path: file.filename,
      bytes: file.bytes,
    }));
  }, [getCurrentAtomicData, globals, mapFile, mapImages, mapImagesFile]);

  const prepareTestLevel = useCallback(
    (customFiles?: readonly PreviewVfsFile[], fromMainMenu = false) => {
      if (desktopBridge()) {
        if (fromMainMenu && desktopInput) void playDesktopGame();
        else void testDesktopLevel(customFiles !== undefined);
        return;
      }
      setPreviewFromMainMenu(fromMainMenu);
      if (fromMainMenu) {
        previewLevelData.current = null;
        setPreviewCustomFiles(customFiles);
        setTerrainDataBytes(null);
        setTerrainRsrcBytes(null);
        setTerrainTextureBytes(null);
        setTestDialogOpen(true);
        return;
      }
      const combinedDataResult = combineLevelData(getCurrentAtomicData());
      if (combinedDataResult.isErr()) {
        toast.error("Preview failed", {
          description: combinedDataResult.error,
        });
        return;
      }
      const combinedData = prepareDownloadData(
        combinedDataResult.value,
        globals,
      );
      const playability = validateLevelPlayability(combinedData, globals.GAME_TYPE, false);
      if (playability.isErr()) {
        toast.error("Level preview blocked", {
          description: playability.error,
          classNames: { description: "whitespace-pre-line" },
        });
        return;
      }
      previewLevelData.current = { data: combinedData, metadataEnabled: getFeatureFlags().levelMetadata };
      console.info("[GamePreview] Preparing preview level data", {
        game: globals.GAME_NAME,
        dataType: globals.DATA_TYPE,
        levelNumber: previewLevelNumber,
        hasMapImages: Boolean(mapImages?.length),
        mapImagesCount: mapImages?.length ?? 0,
      });
      // Reset bytes to undefined (loading sentinel) and open the dialog immediately so
      // the user sees the level selector without any delay.  Serialization (including
      // async LZSS compression for STANDARD games) runs in the background.  The
      // GamePreviewHost shows "Preparing level data…" until the bytes arrive.
      setPreviewCustomFiles(customFiles);
      setTerrainDataBytes(undefined);
      setTerrainRsrcBytes(undefined);
      setTerrainTextureBytes(undefined);
      setTestDialogOpen(true);
      const previewToastId = "prepare-preview-level-data";
      void buildPreviewTerrainBlobs(
        combinedData,
        globals,
        mapImages,
        ({ message, completed, total }) => {
          const description =
            completed && total ? `${message} (${completed}/${total})` : message;
          toast.loading("Preparing level data...", {
            id: previewToastId,
            description,
          });
        },
        false,
      )
        .then((blobs) => {
          if (!blobs) {
            console.error(
              "[GamePreview] Preview serialization returned no bytes",
              {
                game: globals.GAME_NAME,
                dataType: globals.DATA_TYPE,
              },
            );
            toast.error("Preview failed", {
              id: previewToastId,
              description:
                "Could not serialize the selected level for preview.",
            });
            setTerrainDataBytes(null);
            setTerrainRsrcBytes(null);
            setTerrainTextureBytes(null);
            return;
          }
          console.info("[GamePreview] Preview level data serialized", {
            game: globals.GAME_NAME,
            dataBytes: blobs.dataBytes?.byteLength ?? null,
            rsrcBytes: blobs.rsrcBytes?.byteLength ?? null,
            textureBytes: blobs.textureBytes?.byteLength ?? null,
          });
          setTerrainDataBytes(blobs.dataBytes);
          setTerrainRsrcBytes(blobs.rsrcBytes);
          setTerrainTextureBytes(blobs.textureBytes);
          toast.dismiss(previewToastId);
        })
        .catch((error: unknown) => {
          console.error("[GamePreview] Preview serialization failed", error);
          const parseResult = errorSchema.safeParse(error);
          toast.error("Preview failed", {
            id: previewToastId,
            description: parseResult.success
              ? parseResult.data
              : "Could not serialize the selected level for preview.",
          });
          setTerrainDataBytes(null);
          setTerrainRsrcBytes(null);
          setTerrainTextureBytes(null);
        });
    },
    [getCurrentAtomicData, globals, mapImages, previewLevelNumber, desktopInput, testDesktopLevel, playDesktopGame],
  );

  const canLaunchPreparedLevel = useCallback((levelNumber: number) => {
    const snapshot = previewLevelData.current;
    if (!snapshot) return true;
    const { data, metadataEnabled } = snapshot;
    const options = { id: "preview-level-objectives", classNames: { description: "whitespace-pre-line" } };
    const needsStart = usesTerrainPlayerStart(globals.GAME_TYPE, levelNumber, data, metadataEnabled);
    const playability = validateLevelPlayability(data, globals.GAME_TYPE, needsStart, metadataEnabled, "direct-preview");
    if (playability.isErr()) {
      toast.error("Level preview blocked", { ...options, description: playability.error });
      return false;
    }
    const blockers = getLevelLaunchIssues(data, globals.GAME_TYPE, levelNumber, metadataEnabled);
    if (blockers.length > 0) {
      toast.error("Level preview blocked", { ...options, description: blockers.join("\n") });
      return false;
    }
    const issues = getLevelObjectiveIssues(data, globals.GAME_TYPE, levelNumber, metadataEnabled);
    if (issues.length > 0) {
      toast.warning("Level objectives need attention", { ...options, description: issues.join("\n") });
    } else {
      toast.dismiss(options.id);
    }
    return true;
  }, [globals.GAME_TYPE]);

  const handleTestLevel = useCallback(() => {
    prepareTestLevel(undefined);
  }, [prepareTestLevel]);

  const handlePreviewFromMainMenu = useCallback(() => {
    prepareTestLevel(undefined, true);
  }, [prepareTestLevel]);

  const handlePreviewWithScripts = useCallback(async () => {
    const previewFilesResult = await buildPreviewScriptFilesAsync(
      scriptWorkspace,
    );
    if (previewFilesResult.isErr()) {
      toast.error("Preview failed", {
        description: previewFilesResult.error,
      });
      return;
    }

    prepareTestLevel(previewFilesResult.value);
  }, [prepareTestLevel, scriptWorkspace]);

  const handlePreviewFromMainMenuWithScripts = useCallback(async () => {
    const previewFilesResult = await buildPreviewScriptFilesAsync(
      scriptWorkspace,
    );
    if (previewFilesResult.isErr()) {
      toast.error("Preview failed", {
        description: previewFilesResult.error,
      });
      return;
    }

    prepareTestLevel(previewFilesResult.value, true);
  }, [prepareTestLevel, scriptWorkspace]);

  const handleDownloadScriptPackage = useCallback(async () => {
    const zipResult = await buildScriptPackageZipAsync(scriptWorkspace);
    if (zipResult.isErr()) {
      toast.error("Script package failed", {
        description: zipResult.error,
      });
      return;
    }

    downloadArchive(
      zipResult.value,
      `scripts-${previewScriptContext.levelKey}.zip`,
    );
    toast.success("Downloaded script package");
  }, [previewScriptContext.levelKey, scriptWorkspace]);

  const handleDownloadExtendedPackage = useCallback(async () => {
    const originalFiles = await buildOriginalCompatibleFiles();
    if (!originalFiles) {
      return;
    }

    const scriptFilesResult = await buildScriptPackageFilesAsync(
      scriptWorkspace,
    );
    if (scriptFilesResult.isErr()) {
      toast.error("Extended package failed", {
        description: scriptFilesResult.error,
      });
      return;
    }

    const archiveEntries: Record<string, Uint8Array> = {};
    for (const file of originalFiles) {
      archiveEntries[`Original/${file.path}`] = file.bytes;
    }
    for (const file of scriptFilesResult.value) {
      archiveEntries[file.path] = file.bytes;
    }

    downloadArchive(
      zipSync(archiveEntries, { level: 6 }),
      `extended-level-${previewScriptContext.levelKey}.zip`,
    );
    toast.success("Downloaded extended level package");
  }, [
    buildOriginalCompatibleFiles,
    previewScriptContext.levelKey,
    scriptWorkspace,
  ]);

  const handleUploadScriptPackage = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".zip";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        return;
      }

      void file
        .arrayBuffer()
        .then(async (buffer) => {
          const importResult = await importScriptPackageZipAsync(
            new Uint8Array(buffer),
            previewScriptContext,
          );
          if (importResult.isErr()) {
            toast.error("Import failed", {
              description: importResult.error,
            });
            return;
          }

          setScriptWorkspaceStore((currentStore) =>
            replaceScriptWorkspace(currentStore, importResult.value),
          );
          toast.success("Imported script package");
        })
        .catch(() => {
          toast.error("Import failed", {
            description: "Could not read the selected package file.",
          });
        });
    };

    input.click();
  }, [previewScriptContext, setScriptWorkspaceStore]);

  // Handle tunnel data updates
  const handleTunnelDataUpdate = useCallback((data: TunnelData) => {
    setTunnelData(data);
  }, []);

  // Handle tunnel editor close
  const handleTunnelClose = useCallback(() => {
    clearAllState();
  }, [clearAllState]);

  const handleDownload = useCallback(() => {
    // Keep the click handler lightweight so the menu interaction stays responsive.
    // The actual serialization happens in the level I/O worker inside saveMap().
    setBlockHistoryUpdate(true);
    setProcessed(true);
  }, [setBlockHistoryUpdate]);

  const handleSaveToCloud = useCallback(async () => {
    const cloudToastId = "save-to-cloud";
    toast.loading("Checking sign-in…", { id: cloudToastId });
    const authResult = await getMe();
    if (authResult.isErr()) {
      toast.error("Sign in to save to cloud", {
        id: cloudToastId,
        description: "Use the account button in the top right.",
        action: {
          label: "Sign in",
          onClick: () => {
            window.location.href = getGoogleSignInUrl(window.location.href);
          },
        },
      });
      return;
    }

    const snapshot = getCurrentAtomicData();
    const combinedDataResult = combineLevelData(snapshot);
    if (combinedDataResult.isErr()) {
      toast.error("Could not save: level data error", {
        id: cloudToastId,
        description: combinedDataResult.error,
      });
      return;
    }

    toast.loading("Saving to cloud…", { id: cloudToastId });
    const saved = await createSavedLevel({
      gameName: String(globals.GAME_TYPE),
      levelId: mapFile?.name ?? "unknown",
      displayName: mapFile?.name ?? "Untitled Level",
      payload: combinedDataResult.value,
      sourceFileMetadata: mapFile
        ? { fileName: mapFile.name, fileSize: mapFile.size }
        : undefined,
    });
    if (saved.isErr()) {
      toast.error("Save failed", { id: cloudToastId, description: saved.error.message });
      return;
    }

    markDataSaved(snapshot);
    toast.success("Level saved to cloud!", { id: cloudToastId });
  }, [getCurrentAtomicData, globals, mapFile, markDataSaved]);

  const handleExportEngineTerrain = useEngineTerrainExport(headerData, terrainData, globals, mapFile?.name ?? "Untitled");
  const handlePreviewEngineTerrain = useEngineTerrainPreview(headerData, terrainData, globals, mapFile?.name ?? "Untitled", setEngineTerrainPreview);

  const handleConfirmNewMap = useCallback(() => {
    setNewMapConfirmOpen(false);
    clearAllState();
  }, [clearAllState]);

  const mapWidth = headerData?.Hedr[1000].obj.mapWidth ?? 0;
  const mapHeight = headerData?.Hedr[1000].obj.mapHeight ?? 0;
  const itemCount = itemData?.Itms?.[1000]?.obj.length ?? 0;
  const fenceCount = fenceData?.Fenc?.[1000]?.obj.length ?? 0;
  const splineCount = splineData?.Spln?.[1000]?.obj.length ?? 0;
  const gameName = globals.GAME_NAME;
  const handleDownloadContext = useCallback(() => {
    downloadEditorContext({
      kind: "level",
      game: gameName,
      previewLevelIndex: previewLevelNumber,
      dimensions: { width: mapWidth, height: mapHeight },
      objectCounts: { items: itemCount, fences: fenceCount, splines: splineCount },
    });
  }, [gameName, previewLevelNumber, mapWidth, mapHeight, itemCount, fenceCount, splineCount]);

  useEffect(() => {
    const left =
      mapFile && mapImages && !tunnelData ? (
        <LevelToolbarIdentity
          fileName={mapFile.name}
          hasUnsavedChanges={hasUnsavedChanges}
          onNewMap={() => setNewMapConfirmOpen(true)}
        />
      ) : null;
    const editorActions =
      mapFile && mapImages && !tunnelData ? (
        <>
          <LevelActionMenu
            canPreviewInGame={Boolean(GAME_PORT_CONFIGS[globals.GAME_TYPE])}
            canSaveToCloud={canSaveToCloud === true}
            hasScripts={scriptSummary.hasScripts}
            onPreviewInGame={handleTestLevel}
            onPreviewWithScripts={handlePreviewWithScripts}
            onPreviewFromMainMenu={handlePreviewFromMainMenu}
            onPreviewFromMainMenuWithScripts={handlePreviewFromMainMenuWithScripts}
            onDownload={handleDownload}
            onDownloadContext={handleDownloadContext}
            onDownloadExtendedPackage={handleDownloadExtendedPackage}
            onDownloadScriptPackage={handleDownloadScriptPackage}
            onUploadScriptPackage={handleUploadScriptPackage}
            onSaveToCloud={handleSaveToCloud}
            onExportEngineTerrain={terrainData?.YCrd[1000]?.obj.length ? handleExportEngineTerrain : undefined}
            onPreviewEngineTerrain={terrainData?.YCrd[1000]?.obj.length ? handlePreviewEngineTerrain : undefined}
          />
          {GAME_PORT_CONFIGS[globals.GAME_TYPE] && (
            <TestGameDialog
              open={testDialogOpen}
              onOpenChange={setTestDialogOpen}
              gameType={globals.GAME_TYPE}
              levelNumber={previewLevelNumber}
              onLevelNumberChange={setPreviewLevelNumber}
              canLaunchLevel={canLaunchPreparedLevel}
              terrainDataBytes={terrainDataBytes}
              terrainRsrcBytes={terrainRsrcBytes}
              terrainTextureBytes={terrainTextureBytes}
              customFiles={previewCustomFiles}
              normalLaunch={previewFromMainMenu}
            />
          )}
        </>
      ) : null;

    setEditorNavbarOpen(Boolean(left || editorActions));
    setEditorNavbarLeft(left);
    setEditorNavbarActions(editorActions);
  }, [
    globals.GAME_TYPE,
    hasUnsavedChanges,
    handleDownload,
    handleDownloadContext,
    handleSaveToCloud,
    handleExportEngineTerrain,
    handlePreviewEngineTerrain,
    terrainData?.YCrd,
    handleTestLevel,
    handlePreviewFromMainMenu,
    handlePreviewFromMainMenuWithScripts,
    mapFile,
    mapImages,
    canSaveToCloud,
    canLaunchPreparedLevel,
    handleDownloadExtendedPackage,
    handleDownloadScriptPackage,
    previewLevelNumber,
    previewCustomFiles,
    previewFromMainMenu,
    handlePreviewWithScripts,
    setEditorNavbarActions,
    setEditorNavbarLeft,
    setEditorNavbarOpen,
    scriptSummary.hasScripts,
    terrainDataBytes,
    terrainRsrcBytes,
    terrainTextureBytes,
    tunnelData,
    testDialogOpen,
    handleUploadScriptPackage,
  ]);

  if (tunnelData) {
    return (
      <Suspense fallback={<p role="status" className="p-6 text-slate-300">Loading tunnel editor…</p>}>
        <TunnelEditor
          tunnelData={tunnelData}
          fileName={tunnelFileName}
          isPlumbing={tunnelLevelKind === "plumbing"}
          tunnelLevelKind={tunnelLevelKind}
          onUpdateTunnelData={handleTunnelDataUpdate}
          onClose={handleTunnelClose}
        />
      </Suspense>
    );
  }

  if (!mapFile || !mapImages)
    return (
      <UploadPrompt
        mapFile={mapFile}
        setMapFile={setMapFile}
        setMapImagesFile={setMapImagesFile}
        setMapImages={loadMapImages}
        setData={loadMapData}
        setTunnelData={setTunnelData}
        setTunnelFileName={setTunnelFileName}
        setTunnelLevelKind={setTunnelLevelKind}
        onCreateBlankLevel={handleCreateBlankLevel}
        onCreateScriptItemDemoLevel={handleCreateScriptItemDemoLevel}
        onOpenScriptingSample={(sample) => void scriptingSamples.openSample(sample)}
        sampleLoading={scriptingSamples.loading}
      />
    );

  return (
    <div className="flex flex-col gap-2 text-white overflow-hidden min-w-full flex-1 min-h-0">
      {engineTerrainPreview && <Suspense fallback={<p role="status">Preparing engine preview…</p>}><EngineTerrainPreviewDialog packageData={engineTerrainPreview} onClose={() => setEngineTerrainPreview(null)} /></Suspense>}
      <NewMapConfirmDialog
        open={newMapConfirmOpen}
        onOpenChange={setNewMapConfirmOpen}
        onConfirm={handleConfirmNewMap}
      />
      {/* Render editor when we have images; allow some atomic pieces to be null. */}
      {mapImages && headerData && terrainData ? (
        <Suspense fallback={<p role="status" className="p-6 text-slate-300">Loading level editor…</p>}>
          <EditorView
            headerData={headerData}
            setHeaderData={setHeaderDataNonNull}
            itemData={itemData}
            setItemData={setItemData}
            liquidData={liquidData}
            setLiquidData={setLiquidData}
            fenceData={fenceData}
            setFenceData={setFenceData}
            splineData={splineData}
            setSplineData={setSplineData}
            terrainData={terrainData}
            setTerrainData={setTerrainDataNonNull}
            mapImages={mapImages}
            setMapImages={setMapImages}
            undoData={undoData}
            redoData={redoData}
            dataHistory={dataHistory}
          />
        </Suspense>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

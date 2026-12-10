import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Game } from "../data/globals/globals";
import { GamePreviewHost } from "./GamePreviewHost";
import { ScriptRuntimeMonitor } from "./ScriptRuntimeMonitor";
import { queryScriptInspector, queryScriptObjects, type ScriptObjectQuery } from "./utils/scriptInspector";
import { queryScriptState } from "./utils/scriptState";
import type { ScriptStateQuery } from "@pangea/desktop-contracts";
import type { ScriptInspectorSnapshot } from "@pangea/desktop-contracts";
import { GAME_DISPLAY_NAMES, levelLabel } from "./utils/gamePreviewRuntime";
import { GAME_PORT_CONFIGS, getLevelIndex } from "./utils/gamePortConfig";
import {
  advancePreviewSession,
  type PreviewSession,
} from "./utils/previewSessionState";
import type {
  MultiplayerRuntimeEvent,
  PreviewRuntimeModule,
  PreviewVfsFile,
  PreviewRuntimeFailure,
} from "./utils/gamePreviewRuntime";
import {
  getRuntimeDiagnosticMessage,
  queryScriptingStatus,
  selectScriptingStatusModule,
  type PangeaScriptStatusJS,
} from "./utils/scriptRuntimeStatus";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gameType: Game;
  levelNumber: number;
  onLevelNumberChange: (n: number) => void;
  canLaunchLevel?: (levelNumber: number) => boolean;
  terrainDataBytes: Uint8Array | null | undefined;
  terrainRsrcBytes: Uint8Array | null | undefined;
  terrainTextureBytes: Uint8Array | null | undefined;
  customFiles?: readonly PreviewVfsFile[];
  onScriptRuntimeDiagnostic?: (message: string) => void;
  onScriptRuntimeFailure?: (failure: PreviewRuntimeFailure) => void;
  onPreviewRuntimeError?: (message: string) => void;
  onPreviewRuntimeFailure?: (failure: PreviewRuntimeFailure) => void;
  /** When true, launch from the title screen without level selection or terrain injection. */
  normalLaunch?: boolean;
}

export function TestGameDialog(props: Props) {
  const {
    open,
    onOpenChange,
    gameType,
    levelNumber,
    onLevelNumberChange,
    canLaunchLevel,
    terrainDataBytes,
    terrainRsrcBytes,
    terrainTextureBytes,
    customFiles,
    onScriptRuntimeDiagnostic,
    onScriptRuntimeFailure,
    onPreviewRuntimeError,
    onPreviewRuntimeFailure,
    normalLaunch = false,
  } = props;
  const config = GAME_PORT_CONFIGS[gameType];
  const containerRef = useRef<HTMLDivElement>(null);
  const [previewSession, setPreviewSession] = useState<PreviewSession>({
    gameType,
    started: false,
    runToken: 0,
  });
  const isCurrentPreviewSession = open && previewSession.gameType === gameType;
  const previewStarted = isCurrentPreviewSession && previewSession.started;
  const runToken = isCurrentPreviewSession ? previewSession.runToken : 0;
  const currentLevelInfo =
    config.levels.find((level) => getLevelIndex(level) === levelNumber) ??
    config.levels[0];
  const levelLabelText = currentLevelInfo
    ? levelLabel(currentLevelInfo, config.levels.indexOf(currentLevelInfo))
    : "";

  const [scriptStatus, setScriptStatus] = useState<PangeaScriptStatusJS | null>(null);
  const [inspector, setInspector] = useState<ScriptInspectorSnapshot | null>(null);
  const [inspectorError, setInspectorError] = useState<string | undefined>(undefined);
  const [runtimeDiagnosticMessage, setRuntimeDiagnosticMessage] = useState<string | null>(null);
  const [runtimeInitialized, setRuntimeInitialized] = useState(false);
  const activePreviewModuleRef = useRef<PreviewRuntimeModule | null>(null);
  const queryObjects = useCallback((query: ScriptObjectQuery) => queryScriptObjects(selectScriptingStatusModule(activePreviewModuleRef.current, window.Module ?? null), query), []);
  const queryState = useCallback((query: ScriptStateQuery) => queryScriptState(selectScriptingStatusModule(activePreviewModuleRef.current, window.Module ?? null), query), []);
  const lastReportedScriptError = useRef("");
  const lastReportedScriptErrorCount = useRef(0);
  const handlePreviewRuntimeModule = useCallback(
    (module: PreviewRuntimeModule | null): void => {
      activePreviewModuleRef.current = module;
      setInspector(null);
      setInspectorError(undefined);
      setScriptStatus(null);
      setRuntimeInitialized(false);
      if (module) setRuntimeDiagnosticMessage(null);
    },
    [],
  );
  const handlePreviewRuntimeError = useCallback(
    (message: string): void => {
      setRuntimeDiagnosticMessage(message);
        onPreviewRuntimeError?.(message);
    },
    [onPreviewRuntimeError],
  );
  const handlePreviewRuntimeFailure = useCallback(
    (failure: PreviewRuntimeFailure): void => {
      onPreviewRuntimeFailure?.(failure);
    },
    [onPreviewRuntimeFailure],
  );
  const handlePreviewRuntimeEvent = useCallback((event: MultiplayerRuntimeEvent): void => {
    if (event.type === "runtimeInitialized") {
      setRuntimeInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!previewStarted || !runtimeInitialized) {
      lastReportedScriptError.current = "";
      lastReportedScriptErrorCount.current = 0;
      return;
    }
    const interval = setInterval(() => {
      const status = queryScriptingStatus(
        selectScriptingStatusModule(
          activePreviewModuleRef.current,
          window.Module ?? null,
        ),
      );
      setScriptStatus(status);
      const inspected = queryScriptInspector(selectScriptingStatusModule(activePreviewModuleRef.current, window.Module ?? null));
      setInspector(inspected.isOk() ? inspected.value : null);
      setInspectorError(inspected.isErr() ? inspected.error : undefined);
      const runtimeError = status
        ? getRuntimeDiagnosticMessage(status, lastReportedScriptErrorCount.current)
        : null;
      if (runtimeError && runtimeError !== lastReportedScriptError.current) {
        lastReportedScriptError.current = runtimeError;
        onScriptRuntimeDiagnostic?.(runtimeError);
        onScriptRuntimeFailure?.({
          category: "runtime-traceback",
          code: "runtime.traceback",
          message: runtimeError,
        });
      }
      if (status) lastReportedScriptErrorCount.current = status.errorCount;
      if (!runtimeError) {
        lastReportedScriptError.current = "";
      }
    }, 500);
    return () => clearInterval(interval);
  }, [onScriptRuntimeDiagnostic, onScriptRuntimeFailure, previewStarted, runtimeInitialized]);

  const clearRuntimeStatus = () => {
    setRuntimeInitialized(false);
    setScriptStatus(null);
    setRuntimeDiagnosticMessage(null);
    lastReportedScriptError.current = "";
    lastReportedScriptErrorCount.current = 0;
  };

  const launchLevel = (selectedLevel: number, changeSelection = false) => {
    if (!normalLaunch && canLaunchLevel?.(selectedLevel) === false) return;
    if (changeSelection) onLevelNumberChange(selectedLevel);
    clearRuntimeStatus();
    setPreviewSession((currentSession) =>
      advancePreviewSession(currentSession, gameType),
    );
  };

  const handleLevelChange = (value: string) => {
    const selectedLevel = Number(value);
    if (previewStarted) launchLevel(selectedLevel, true);
    else onLevelNumberChange(selectedLevel);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      clearRuntimeStatus();
      setPreviewSession((currentSession) => ({ ...currentSession, started: false }));
    }
    onOpenChange(nextOpen);
  };

  const handleFullscreen = () => {
    containerRef.current?.requestFullscreen();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="w-[90vw] max-w-[90vw] h-[90vh] flex flex-col"
        onEscapeKeyDown={(e) => {
          const lockedElement = document.pointerLockElement;
          if (lockedElement && containerRef.current?.contains(lockedElement)) {
            document.exitPointerLock();
          }
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {normalLaunch
              ? `Play ${GAME_DISPLAY_NAMES[config.game]}`
              : `Preview in ${GAME_DISPLAY_NAMES[config.game]}`}
            {!normalLaunch && levelLabelText ? ` — ${levelLabelText}` : ""}
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 flex-wrap">
          {!normalLaunch && <Button variant="secondary" onClick={() => onOpenChange(false)}>Back to editing</Button>}
          {!normalLaunch && (
            <>
              <label
                className="text-sm font-medium"
                htmlFor="game-level-select"
              >
                {"trackNumber" in (config.levels[0] ?? {})
                  ? "Track:"
                  : "Level:"}
              </label>
              <Select
                value={String(levelNumber)}
                onValueChange={handleLevelChange}
              >
                <SelectTrigger id="game-level-select" className="w-56">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {config.levels.map((level, idx) => (
                    <SelectItem
                      key={getLevelIndex(level)}
                      value={String(getLevelIndex(level))}
                    >
                      {levelLabel(level, idx)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}

          <Button variant="outline" onClick={() => launchLevel(levelNumber)}>
            {previewStarted ? "Reload Game" : "Launch Game"}
          </Button>

          {previewStarted && (
            <Button variant="outline" onClick={handleFullscreen}>
              Fullscreen
            </Button>
          )}
        </div>

        <div className="flex-1 min-h-0 flex gap-4">
          <div
            ref={containerRef}
            className="flex-1 min-h-0 relative rounded overflow-hidden border border-border bg-black"
          >
            {!previewStarted ? (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-center p-6">
                Launch the game to load it directly into the canvas below.
              </div>
            ) : (
              <GamePreviewHost
                key={`${String(gameType)}-${String(runToken)}`}
                config={config}
                levelNumber={levelNumber}
                currentLevelInfo={currentLevelInfo}
                terrainDataBytes={normalLaunch ? null : terrainDataBytes}
                terrainRsrcBytes={normalLaunch ? null : terrainRsrcBytes}
                terrainTextureBytes={normalLaunch ? null : terrainTextureBytes}
                customFiles={customFiles}
                runToken={runToken}
                normalLaunch={normalLaunch}
        onRuntimeError={handlePreviewRuntimeError}
        onRuntimeFailure={handlePreviewRuntimeFailure}
                onRuntimeEvent={handlePreviewRuntimeEvent}
                onRuntimeModule={handlePreviewRuntimeModule}
              />
            )}
          </div>

          {previewStarted && customFiles && customFiles.length > 0 && (
            <ScriptRuntimeMonitor key={`${gameType}:${runToken}`} status={scriptStatus} previewError={runtimeDiagnosticMessage} files={customFiles} inspector={runtimeInitialized ? inspector : null} inspectorError={inspectorError} queryObjects={queryObjects} queryState={queryState} navigationContext={{ game: gameType, onSelectPlacement: () => onOpenChange(false) }} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

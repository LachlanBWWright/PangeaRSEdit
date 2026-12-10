import { Result, ResultAsync, err, ok } from "neverthrow";
import { z, ZodError } from "zod";
import { MultiplayerMatchConfigSchema } from "@/multiplayer/schemas";
import { Game } from "@/data/globals/globals";
import type { MultiplayerMatchConfig } from "@/multiplayer/types";
import { deriveRuntimeMatchIdPair } from "@/multiplayer/pnetPacket";
import { resolveLocalPlayerIndex } from "@/multiplayer/participantIndex";
import type { AnyLevelInfo, GamePortConfig } from "./gamePortConfig";
import {
  buildGameArguments,
  type PreviewVfsFile,
  type PreviewRuntimeModule,
  type MultiplayerRuntimeEvent,
  type StartNetworkMatchFn,
  type PreviewTerrainPaths,
  type PreviewRuntimeFailure,
  type PreviewRuntimeFailureCategory,
  resolvePreviewRuntimeAssetPath,
} from "./gamePreviewRuntimeTypes";
import {
  ensurePreviewPrefsDirs,
  writePreviewCustomFilesToVfs,
  writeTerrainToVfs,
} from "./gamePreviewRuntimeVfs";
import { mapErr } from "../../utils/mapErr";
import { fetchPreviewRuntimeScript } from "./fetchPreviewRuntimeScript";

const SCRIPT_BUNDLE_RETRY_DELAY_MS = 50;
const SCRIPT_BUNDLE_MAX_RETRIES = 200;
const SCRIPT_STATUS_NOT_ENABLED = 1;
const RUNTIME_STOP_GRACE_MS = 3_000;
const GAME_KEYBOARD_EVENT_TYPES = new Set(["keydown", "keyup", "keypress"]);

export interface PreviewModuleOptions {
  readonly config: GamePortConfig;
  readonly levelNumber: number;
  readonly currentLevelInfo: AnyLevelInfo | undefined;
  readonly canvas: HTMLCanvasElement;
  readonly assetBaseUrl: string;
  readonly cacheBustToken: string;
  readonly terrainDataBytes: Uint8Array | null;
  readonly terrainRsrcBytes: Uint8Array | null;
  readonly terrainTextureBytes: Uint8Array | null;
  readonly customFiles?: readonly PreviewVfsFile[];
  readonly terrainPaths: PreviewTerrainPaths | null;
  readonly networkMatchConfig?: unknown;
  readonly localParticipantId?: string | null;
  readonly onStatus: (text: string) => void;
  readonly onError: (text: string) => void;
  readonly onFailure?: (failure: PreviewRuntimeFailure) => void;
  readonly normalLaunch?: boolean;
  readonly deferNetworkStart?: boolean;
  readonly onRuntimeEvent?: (event: MultiplayerRuntimeEvent) => void;
  readonly onStartNetworkMatchReady?: (start: StartNetworkMatchFn) => void;
  readonly onRuntimeModule?: (module: PreviewRuntimeModule) => void;
}

function reportPreviewFailure(
  onError: (text: string) => void,
  onFailure: ((failure: PreviewRuntimeFailure) => void) | undefined,
  category: PreviewRuntimeFailureCategory,
  code: string,
  message: string,
): void {
  onError(message);
  onFailure?.({ category, code, message });
}

function nativeStatusMessageFromCcall(
  ccall: NonNullable<PreviewRuntimeModule["ccall"]>,
  fallback: string,
): string {
  const statusError = Result.fromThrowable(
    () => ccall("PangeaScript_GetStatusLastError", "string", [], []),
    (error) => mapErr(error),
  )();
  if (statusError.isOk() && statusError.value.trim().length > 0) {
    return `${fallback}: ${statusError.value}`;
  }
  return fallback;
}

function nativeStatusMessage(module: PreviewRuntimeModule, fallback: string): string {
  return module.ccall === undefined
    ? fallback
    : nativeStatusMessageFromCcall(module.ccall, fallback);
}

function formatSchemaError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      if (issue.path.length === 0) {
        return issue.message;
      }

      return `${issue.path.join(".")}: ${issue.message}`;
    })
    .join("; ");
}

function normalizeScriptPath(path: string): string {
  return path.replace(/^\/+/, "");
}

function findScriptBundlePath(
  customFiles: readonly PreviewVfsFile[] | undefined,
): string | null {
  const scriptBundlePath = customFiles?.find(
    (file) => normalizeScriptPath(file.path) === "Data/Scripts/dist/main.lua",
  )?.path;

  return scriptBundlePath ? normalizeScriptPath(scriptBundlePath) : null;
}

type ScheduleScriptRetry = (callback: () => void, delay: number) => void;

function retryScriptBundleLoad(
  ccall: NonNullable<PreviewRuntimeModule["ccall"]>,
  scriptBundlePath: string,
  attempt: number,
  onError: (text: string) => void,
  onFailure: ((failure: PreviewRuntimeFailure) => void) | undefined,
  scheduleRetry: ScheduleScriptRetry,
): void {
  const retry = () => retryScriptBundleLoad(ccall, scriptBundlePath, attempt + 1, onError, onFailure, scheduleRetry);
  const enabledResult = Result.fromThrowable(
    () => ccall("PangeaScript_GetStatusEnabled", "boolean", [], []),
    (error) => mapErr(error),
  )();
  if (enabledResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.status", enabledResult.error);
    return;
  }
  const enabledStatusResult = z.boolean().safeParse(enabledResult.value);
  if (!enabledStatusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.status", "PangeaScript_GetStatusEnabled returned an invalid status");
    return;
  }
  if (!enabledStatusResult.data) {
    if (attempt < SCRIPT_BUNDLE_MAX_RETRIES) {
      scheduleRetry(retry, SCRIPT_BUNDLE_RETRY_DELAY_MS);
    }
    return;
  }

  const loadedResult = Result.fromThrowable(
    () => ccall("PangeaScript_GetStatusBundleLoaded", "boolean", [], []),
    (error) => mapErr(error),
  )();
  if (loadedResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.status", loadedResult.error);
    return;
  }
  const loadedStatusResult = z.boolean().safeParse(loadedResult.value);
  if (!loadedStatusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.status", "PangeaScript_GetStatusBundleLoaded returned an invalid status");
    return;
  }
  if (loadedStatusResult.data) {
    return;
  }
  if (attempt >= SCRIPT_BUNDLE_MAX_RETRIES) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload", "PangeaScript bundle did not become loaded before the retry limit");
    return;
  }
  const startupResult = Result.fromThrowable(
    () =>
      ccall(
        "PangeaScript_SetStartupScript",
        "number",
        ["string"],
        [scriptBundlePath],
      ),
    (error) => mapErr(error),
  )();
  if (startupResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup", startupResult.error);
    return;
  }
  const startupStatusResult = z.number().safeParse(startupResult.value);
  if (!startupStatusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup.status", "PangeaScript_SetStartupScript returned an invalid retry status");
    return;
  }
  if (startupStatusResult.data === SCRIPT_STATUS_NOT_ENABLED) {
    scheduleRetry(retry, SCRIPT_BUNDLE_RETRY_DELAY_MS);
    return;
  }
  if (startupStatusResult.data !== 0) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup", nativeStatusMessageFromCcall(ccall, `PangeaScript_SetStartupScript failed with status ${startupStatusResult.data}`));
    return;
  }
  const retryResult = Result.fromThrowable(
    () => ccall("PangeaScript_Reload", "number", [], []),
    (error) => mapErr(error),
  )();
  if (retryResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload", retryResult.error);
    return;
  }
  const retryStatusResult = z.number().safeParse(retryResult.value);
  if (!retryStatusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload.status", "PangeaScript_Reload returned an invalid retry status");
    return;
  }
  if (retryStatusResult.data === SCRIPT_STATUS_NOT_ENABLED) {
    scheduleRetry(retry, SCRIPT_BUNDLE_RETRY_DELAY_MS);
    return;
  }
  if (retryStatusResult.data !== 0) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload", nativeStatusMessageFromCcall(ccall, `PangeaScript_Reload failed with status ${retryStatusResult.data}`));
    return;
  }
  scheduleRetry(retry, SCRIPT_BUNDLE_RETRY_DELAY_MS);
}

function configureScriptingExports(
  module: PreviewRuntimeModule,
  customFiles: readonly PreviewVfsFile[] | undefined,
  onError: (text: string) => void,
  onFailure: ((failure: PreviewRuntimeFailure) => void) | undefined,
  scheduleRetry: ScheduleScriptRetry,
): void {
  const scriptBundlePath = findScriptBundlePath(customFiles);
  if (!scriptBundlePath) {
    return;
  }

  const ccall = module.ccall;
  if (!ccall) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "runtime.ccall", "Emscripten ccall is unavailable");
    return;
  }

  const startupResult = Result.fromThrowable(
    () =>
      ccall(
        "PangeaScript_SetStartupScript",
        "number",
        ["string"],
        [scriptBundlePath],
      ),
    (error) => mapErr(error),
  )();
  if (startupResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup", startupResult.error);
    return;
  }
  const statusResult = z.number().safeParse(startupResult.value);
  if (!statusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup.status", "PangeaScript_SetStartupScript returned an invalid status");
    return;
  }
  if (statusResult.data !== 0) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.startup", nativeStatusMessage(module, `PangeaScript_SetStartupScript failed with status ${statusResult.data}`));
    return;
  }

  const reloadResult = Result.fromThrowable(
    () => ccall("PangeaScript_Reload", "number", [], []),
    (error) => mapErr(error),
  )();
  if (reloadResult.isErr()) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload", reloadResult.error);
    return;
  }
  const reloadStatusResult = z.number().safeParse(reloadResult.value);
  if (!reloadStatusResult.success) {
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload.status", "PangeaScript_Reload returned an invalid status");
    return;
  }
  const retry = () => retryScriptBundleLoad(ccall, scriptBundlePath, 0, onError, onFailure, scheduleRetry);
  if (reloadStatusResult.data !== 0) {
    if (reloadStatusResult.data === SCRIPT_STATUS_NOT_ENABLED) {
      scheduleRetry(retry, SCRIPT_BUNDLE_RETRY_DELAY_MS);
      return;
    }
    reportPreviewFailure(onError, onFailure, "native-adapter", "scripting.reload", nativeStatusMessage(module, `PangeaScript_Reload failed with status ${reloadStatusResult.data}`));
    return;
  }

  scheduleRetry(retry, 0);
}

function applyNetworkMatchConfig(
  module: PreviewRuntimeModule,
  rawMatchConfig: unknown,
  localParticipantId?: string | null,
): Result<void, string> {
  const ccall = module.ccall;
  if (!ccall) {
    return err("Emscripten ccall is unavailable");
  }

  const parsedMatchConfig =
    MultiplayerMatchConfigSchema.safeParse(rawMatchConfig);
  if (!parsedMatchConfig.success) {
    return err(
      `Invalid multiplayer match config: ${formatSchemaError(parsedMatchConfig.error)}`,
    );
  }

  const matchConfig: MultiplayerMatchConfig = parsedMatchConfig.data;
  const localPlayerIndexResult = resolveLocalPlayerIndex(
    matchConfig,
    localParticipantId,
  );
  if (localPlayerIndexResult.isErr()) {
    return err(localPlayerIndexResult.error);
  }
  const localPlayerIndex = localPlayerIndexResult.value;
  const matchIdPair = deriveRuntimeMatchIdPair(
    matchConfig.matchId,
    matchConfig.seed,
  );
  const configJson = JSON.stringify({
    ...matchConfig,
    localPlayerIndex,
    hostPlayerIndex: matchConfig.hostPlayerIndex,
    isHost: localParticipantId === matchConfig.hostParticipantId ? 1 : 0,
    playerCount: matchConfig.players.length,
    matchIdLow: matchIdPair.low,
    matchIdHigh: matchIdPair.high,
  });
  return Result.fromThrowable(
    () =>
      ccall(
        "PangeaGame_SetNetworkMatchConfig",
        null,
        ["string", "number"],
        [configJson, configJson.length],
      ),
    (e) => mapErr(e),
  )().map(() => undefined);
}

function createStartNetworkMatch(
  module: PreviewRuntimeModule,
): StartNetworkMatchFn {
  return () => {
    const ccall = module.ccall;
    if (!ccall) {
      return err("Emscripten ccall is unavailable");
    }
    return Result.fromThrowable(
      () => ccall("PangeaGame_StartNetworkMatch", null, [], []),
      (e) => mapErr(e),
    )().map(() => undefined);
  };
}

export function createPreviewModule(
  options: PreviewModuleOptions,
): PreviewRuntimeModule {
  const {
    config,
    levelNumber,
    currentLevelInfo,
    canvas,
    assetBaseUrl,
    cacheBustToken,
    terrainDataBytes,
    terrainRsrcBytes,
    terrainTextureBytes,
    customFiles,
    terrainPaths,
    networkMatchConfig,
    localParticipantId,
    onStatus,
    onError,
    onFailure,
    normalLaunch = false,
    deferNetworkStart = false,
    onRuntimeEvent,
    onStartNetworkMatchReady,
    onRuntimeModule,
  } = options;

  let runtimeInitialized = false;
  let startupCancelled = false;
  const waitForNativeLevel = Boolean(
    networkMatchConfig && deferNetworkStart && config.game === Game.CRO_MAG,
  );
  let overlayFallbackTimer: number | undefined;
  let scriptRetryTimer: number | undefined;
  function scheduleOverlayFallback(): void {
    if (startupCancelled || networkMatchConfig || overlayFallbackTimer !== undefined) return;
    overlayFallbackTimer = window.setTimeout(() => {
      if (!runtimeInitialized) {
        runtimeInitialized = true;
        onStatus("");
      }
    }, 8_000);
  }
  function clearOverlayFallback(): void {
    if (overlayFallbackTimer !== undefined) {
      window.clearTimeout(overlayFallbackTimer);
      overlayFallbackTimer = undefined;
    }
  }

  function scheduleScriptRetry(callback: () => void, delay: number): void {
    scriptRetryTimer = window.setTimeout(() => {
      scriptRetryTimer = undefined;
      callback();
    }, delay);
  }

  function cancelStartupTasks(): void {
    startupCancelled = true;
    clearOverlayFallback();
    if (scriptRetryTimer !== undefined) {
      window.clearTimeout(scriptRetryTimer);
      scriptRetryTimer = undefined;
    }
  }

  const moduleRef: { current: PreviewRuntimeModule | null } = { current: null };

  const result: PreviewRuntimeModule = {
    pangeaNetworkStartRequested: false,
    onNetworkLevelReady: waitForNativeLevel
      ? () => onRuntimeEvent?.({ type: "runtimeLevelReady" })
      : undefined,
    canvas,
    keyboardListeningElement: canvas,
    webglContextAttributes: {
      powerPreference: "high-performance",
      antialias: false,
      preserveDrawingBuffer: false,
    },
    requestQuitFn: config.requestQuitFn,
    cancelStartupTasks,
    arguments: buildGameArguments(
      config,
      levelNumber,
      terrainPaths?.dataPath ?? null,
      normalLaunch,
    ),
    preInit: [
      () => {
        const module = moduleRef.current;
        if (!module) {
          return;
        }

        ensurePreviewPrefsDirs(module, config);
      },
    ],
    preRun: [
      () => {
        // The generated .data package loaders also use preRun to populate the
        // VFS. Terrain replacement must wait until onRuntimeInitialized below.
        scheduleOverlayFallback();
      },
    ],
    locateFile: (path: string) =>
      new URL(resolvePreviewRuntimeAssetPath(path), assetBaseUrl).href +
      `?v=${cacheBustToken}`,
    setStatus: (text: string) => {
      if (!runtimeInitialized || text === "") {
        onStatus(text);
      }
    },
    monitorRunDependencies: (left: number) => {
      if (runtimeInitialized) return;
      onStatus(left > 0 ? `Loading game… (${left})` : "Starting game…");
    },
    onRuntimeInitialized: () => {
      if (startupCancelled) return;
      clearOverlayFallback();
      runtimeInitialized = true;
      onStatus("");
      onRuntimeEvent?.({ type: "runtimeInitialized" });

      const module = moduleRef.current;
      if (!module) {
        return;
      }
      onRuntimeModule?.(module);

      if (terrainPaths && !normalLaunch) {
        // Emscripten invokes onRuntimeInitialized after preRun and before
        // callMain, so packaged files exist but the game has not loaded a level.
        const terrainWritten = writeTerrainToVfs(
          module,
          config,
          currentLevelInfo,
          terrainPaths,
          terrainDataBytes,
          terrainRsrcBytes,
          terrainTextureBytes ?? null,
          customFiles,
          (message) => reportPreviewFailure(onError, onFailure, "packaging", "preview.vfs", message),
        );
        if (!terrainWritten) {
          return;
        }
      } else if (customFiles && customFiles.length > 0) {
        const customFilesWritten = writePreviewCustomFilesToVfs(
          module,
          customFiles,
          (message) => reportPreviewFailure(onError, onFailure, "packaging", "preview.vfs", message),
        );
        if (!customFilesWritten) {
          return;
        }
      }

      configureScriptingExports(module, customFiles, onError, onFailure, scheduleScriptRetry);

      if (!normalLaunch) {
        const skipToLevel = config.getSkipToLevelCcall?.(levelNumber);
        if (skipToLevel) {
          const skipResult = Result.fromThrowable(
            () =>
              module.ccall?.(
                skipToLevel.fn,
                skipToLevel.returnType,
                skipToLevel.argTypes,
                skipToLevel.args,
            ),
            (e) => mapErr(e),
          )();
          if (skipResult.isErr()) {
            onRuntimeEvent?.({
              type: "runtimeLoadFailed",
              detail: skipResult.error,
            });
            reportPreviewFailure(onError, onFailure, "native-adapter", "runtime.level", nativeStatusMessage(module, skipResult.error));
            return;
          }
        }
      }

      if (networkMatchConfig && !normalLaunch) {
        const configResult = applyNetworkMatchConfig(
          module,
          networkMatchConfig,
          localParticipantId,
        );
        if (configResult.isErr()) {
          onRuntimeEvent?.({
            type: "runtimeLoadFailed",
            detail: configResult.error,
          });
          reportPreviewFailure(onError, onFailure, "native-adapter", "runtime.network-config", configResult.error);
          return;
        }
        onRuntimeEvent?.({ type: "runtimeConfigApplied" });
        const startNetworkMatch = createStartNetworkMatch(module);
        onStartNetworkMatchReady?.(startNetworkMatch);
        if (!waitForNativeLevel) {
          onRuntimeEvent?.({ type: "runtimeLevelReady" });
        }
        if (!deferNetworkStart) {
          const startResult = startNetworkMatch();
          if (startResult.isErr()) {
            onRuntimeEvent?.({
              type: "runtimeLoadFailed",
              detail: startResult.error,
            });
            reportPreviewFailure(onError, onFailure, "native-adapter", "runtime.network-start", startResult.error);
            return;
          }
          onRuntimeEvent?.({ type: "runtimeStartNow" });
        }
      }
    },
    postRun: [
      () => {
        clearOverlayFallback();
        runtimeInitialized = true;
        onStatus("");
      },
    ],
    onAbort: (reason: unknown) => {
      cancelStartupTasks();
      let message: string;
      if (typeof reason === "string") {
        message = reason;
      } else {
        message = reason instanceof Error ? reason.message : String(reason);
      }
      reportPreviewFailure(onError, onFailure, "native-adapter", "runtime.abort", message);
    },
  };

  moduleRef.current = result;
  return result;
}

export async function loadPreviewRuntime(
  module: PreviewRuntimeModule,
  scriptUrl: string,
  isCancelled: () => boolean = () => false,
  onRuntimeModule?: (module: PreviewRuntimeModule) => void,
): Promise<Result<() => void, string>> {
  // Fetch before taking ownership of browser globals so a cancelled download
  // cannot restore its globals over a replacement runtime.
  const sourceResult = await fetchPreviewRuntimeScript(scriptUrl);
  if (isCancelled()) return ok(() => undefined);
  if (sourceResult.isErr()) return err(sourceResult.error);
  const source = sourceResult.value;

  let stopped = false;
  let stopRequested = false;
  const pendingRafIds = new Set<number>();
  const pendingTimerIds = new Set<number>();
  const realRaf = window.requestAnimationFrame.bind(window);
  const realCaf = window.cancelAnimationFrame.bind(window);
  const realSetTimeout = window.setTimeout.bind(window);
  const realClearTimeout = window.clearTimeout.bind(window);
  const realAddEventListener = EventTarget.prototype.addEventListener;
  const realRemoveEventListener = EventTarget.prototype.removeEventListener;
  const prevWindowAddEventListener = window.addEventListener;
  const prevWindowRemoveEventListener = window.removeEventListener;
  const prevDocumentAddEventListener = document.addEventListener;
  const prevDocumentRemoveEventListener = document.removeEventListener;

  interface WrappedKeyboardListener {
    readonly target: EventTarget;
    readonly type: string;
    readonly original: EventListenerOrEventListenerObject;
    readonly wrapped: EventListener;
    readonly options?: boolean | AddEventListenerOptions;
  }

  const wrappedKeyboardListeners: WrappedKeyboardListener[] = [];

  function previewOwnsKeyboardEvent(event: Event): boolean {
    return (
      document.activeElement === module.canvas ||
      event.target === module.canvas
    );
  }

  function shouldWrapKeyboardListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
  ): boolean {
    return (
      listener !== null &&
      GAME_KEYBOARD_EVENT_TYPES.has(type) &&
      (target === window || target === document)
    );
  }

  function createKeyboardListenerWrapper(
    target: EventTarget,
    listener: EventListenerOrEventListenerObject,
  ): EventListener {
    return function wrappedGameKeyboardListener(event: Event): void {
      if (!previewOwnsKeyboardEvent(event)) {
        return;
      }
      if (typeof listener === "function") {
        listener.call(target, event);
        return;
      }
      listener.handleEvent(event);
    };
  }

  function findWrappedKeyboardListener(
    target: EventTarget,
    type: string,
    original: EventListenerOrEventListenerObject,
  ): WrappedKeyboardListener | undefined {
    return wrappedKeyboardListeners.find(
      (listener) =>
        listener.target === target &&
        listener.type === type &&
        listener.original === original,
    );
  }

  function removeTrackedKeyboardListeners(): void {
    for (const listener of wrappedKeyboardListeners) {
      callRemoveEventListener(
        listener.target,
        listener.type,
        listener.wrapped,
        listener.options,
      );
    }
    wrappedKeyboardListeners.length = 0;
  }

  function callAddEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (target === window) {
      Reflect.apply(prevWindowAddEventListener, window, [type, listener, options]);
      return;
    }
    if (target === document) {
      Reflect.apply(prevDocumentAddEventListener, document, [
        type,
        listener,
        options,
      ]);
      return;
    }
    realAddEventListener.call(target, type, listener, options);
  }

  function callRemoveEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ): void {
    if (target === window) {
      Reflect.apply(prevWindowRemoveEventListener, window, [
        type,
        listener,
        options,
      ]);
      return;
    }
    if (target === document) {
      Reflect.apply(prevDocumentRemoveEventListener, document, [
        type,
        listener,
        options,
      ]);
      return;
    }
    realRemoveEventListener.call(target, type, listener, options);
  }

  function patchKeyboardListeners(): void {
    function addPreviewEventListener(
      this: EventTarget,
      type: string,
      listener: EventListenerOrEventListenerObject | null,
      options?: boolean | AddEventListenerOptions,
    ): void {
      if (listener === null) {
        callAddEventListener(this, type, listener, options);
        return;
      }
      if (!shouldWrapKeyboardListener(this, type, listener)) {
        callAddEventListener(this, type, listener, options);
        return;
      }

      const existing = findWrappedKeyboardListener(this, type, listener);
      if (existing) {
        callAddEventListener(this, type, existing.wrapped, options);
        return;
      }

      const wrapped = createKeyboardListenerWrapper(this, listener);
      wrappedKeyboardListeners.push({
        target: this,
        type,
        original: listener,
        wrapped,
        options,
      });
      callAddEventListener(this, type, wrapped, options);
    }

    function removePreviewEventListener(
      this: EventTarget,
      type: string,
      listener: EventListenerOrEventListenerObject | null,
      options?: boolean | EventListenerOptions,
    ): void {
      if (listener === null) {
        callRemoveEventListener(this, type, listener, options);
        return;
      }

      const existing = findWrappedKeyboardListener(this, type, listener);
      if (!existing) {
        callRemoveEventListener(this, type, listener, options);
        return;
      }

      callRemoveEventListener(this, type, existing.wrapped, options);
      const index = wrappedKeyboardListeners.indexOf(existing);
      if (index >= 0) {
        wrappedKeyboardListeners.splice(index, 1);
      }
    }

    EventTarget.prototype.addEventListener = addPreviewEventListener;
    EventTarget.prototype.removeEventListener = removePreviewEventListener;
    window.addEventListener = addPreviewEventListener;
    window.removeEventListener = removePreviewEventListener;
    document.addEventListener = addPreviewEventListener;
    document.removeEventListener = removePreviewEventListener;
  }

  function gameRaf(callback: FrameRequestCallback): number {
    const id = realRaf((time: number) => {
      pendingRafIds.delete(id);
      if (!stopped) callback(time);
    });
    pendingRafIds.add(id);
    return id;
  }

  function gameCaf(id: number): void {
    pendingRafIds.delete(id);
    realCaf(id);
  }

  function gameSetTimeout(
    handler: TimerHandler,
    delay?: number,
    ...args: unknown[]
  ): number {
    const id = realSetTimeout(() => {
      pendingTimerIds.delete(id);
      if (stopped) return;
      if (typeof handler === "function") {
        handler(...args);
      }
    }, delay);
    pendingTimerIds.add(id);
    return id;
  }

  function gameClearTimeout(id?: number): void {
    if (typeof id === "number") {
      pendingTimerIds.delete(id);
    }
    realClearTimeout(id);
  }

  function requestRuntimeQuit(): boolean {
    const quitFn = module.requestQuitFn;
    const ccall = module.ccall;
    if (!quitFn || !ccall) {
      return false;
    }
    const quitResult = Result.fromThrowable(
      () => ccall(quitFn, null, [], []),
      (e) => mapErr(e),
    )();
    return quitResult.isOk();
  }

  function finishStop(restoreGlobals: boolean): void {
    stopped = true;
    for (const id of pendingRafIds) realCaf(id);
    for (const id of pendingTimerIds) realClearTimeout(id);
    pendingRafIds.clear();
    pendingTimerIds.clear();
    // A delayed cooperative quit may finish after a replacement runtime has
    // installed its globals. Only the active runtime may restore them.
    if (restoreGlobals && window.Module === module) {
      restoreWindowGlobals();
    }
    removeTrackedKeyboardListeners();
    for (const ctx of trackedAudioContexts) {
      if (ctx.state !== "closed") {
        void ResultAsync.fromPromise(ctx.close(), (e) => mapErr(e));
      }
    }
  }

  const prevWindowRaf = window.requestAnimationFrame;
  const prevWindowCaf = window.cancelAnimationFrame;
  const prevWindowSt = window.setTimeout;
  const prevWindowCt = window.clearTimeout;
  const patchedWindowSetTimeout = Object.assign(gameSetTimeout, prevWindowSt);
  const patchedWindowClearTimeout = Object.assign(
    gameClearTimeout,
    prevWindowCt,
  );
  Result.fromThrowable(
    () => {
      window.requestAnimationFrame = gameRaf;
      window.cancelAnimationFrame = gameCaf;
      window.setTimeout = patchedWindowSetTimeout;
      window.clearTimeout = patchedWindowClearTimeout;
      patchKeyboardListeners();
    },
    (e) => mapErr(e),
  )();

  const trackedAudioContexts = new Set<AudioContext>();
  let previewAudioMuted = false;
  module.setPreviewAudioMuted = (muted) => {
    previewAudioMuted = muted;
    return ResultAsync.combine([...trackedAudioContexts].filter((context) => context.state !== "closed").map((context) =>
      Result.fromThrowable(() => muted ? context.suspend() : savedAudioContext.prototype.resume.call(context), (error) => mapErr(error))()
        .asyncAndThen((promise) => ResultAsync.fromPromise(promise, (error) => mapErr(error))),
    )).map(() => undefined);
  };
  const savedAudioContext = window.AudioContext;
  if (savedAudioContext) {
    class TrackedAudioContext extends savedAudioContext {
      constructor(opts?: AudioContextOptions) {
        super(opts);
        trackedAudioContexts.add(this);
        if (previewAudioMuted) void Result.fromThrowable(() => this.suspend(), (error) => mapErr(error))()
          .asyncAndThen((promise) => ResultAsync.fromPromise(promise, (error) => mapErr(error)));
      }
      override resume(): Promise<void> {
        if (previewAudioMuted) return Promise.resolve();
        return Result.fromThrowable(() => super.resume(), (error) => mapErr(error))()
          .asyncAndThen((promise) => ResultAsync.fromPromise(promise, (error) => mapErr(error)))
          .match(() => undefined, () => undefined);
      }
    }
    Result.fromThrowable(
      () => {
        window.AudioContext = TrackedAudioContext;
      },
      (e) => mapErr(e),
    )();
  }

  function restoreWindowGlobals(): void {
    Result.fromThrowable(
      () => {
        removeTrackedKeyboardListeners();
        EventTarget.prototype.addEventListener = realAddEventListener;
        EventTarget.prototype.removeEventListener = realRemoveEventListener;
        window.addEventListener = prevWindowAddEventListener;
        window.removeEventListener = prevWindowRemoveEventListener;
        document.addEventListener = prevDocumentAddEventListener;
        document.removeEventListener = prevDocumentRemoveEventListener;
        window.requestAnimationFrame = prevWindowRaf;
        window.cancelAnimationFrame = prevWindowCaf;
        window.setTimeout = prevWindowSt;
        window.clearTimeout = prevWindowCt;
        if (savedAudioContext) {
          window.AudioContext = savedAudioContext;
        }
      },
      (e) => mapErr(e),
    )();
  }

  const runner = Result.fromThrowable(
    (): ((
      module: PreviewRuntimeModule,
      window: Window,
      raf: (cb: FrameRequestCallback) => number,
      caf: (id: number) => void,
      st: (handler: TimerHandler, delay?: number, ...args: unknown[]) => number,
      ct: (id?: number) => void,
    ) => PreviewRuntimeModule) => {
      const runnerFactory = new Function(
        "module",
        "window",
        "requestAnimationFrame",
        "cancelAnimationFrame",
        "setTimeout",
        "clearTimeout",
        `"use strict"; var Module = module;\n${source}\nreturn Module;`,
      );
      return (
        module: PreviewRuntimeModule,
        window: Window,
        raf: (cb: FrameRequestCallback) => number,
        caf: (id: number) => void,
        st: (
          handler: TimerHandler,
          delay?: number,
          ...args: unknown[]
        ) => number,
        ct: (id?: number) => void,
      ): PreviewRuntimeModule =>
        Reflect.apply(runnerFactory, undefined, [
          module,
          window,
          raf,
          caf,
          st,
          ct,
        ]);
    },
    (e) => mapErr(e),
  )();

  if (runner.isErr()) {
    restoreWindowGlobals();
    return err(runner.error);
  }

  if (isCancelled()) {
    restoreWindowGlobals();
    return ok(() => undefined);
  }

  const runResult = Result.fromThrowable(
    () =>
      runner.value(
        module,
        window,
        gameRaf,
        gameCaf,
        gameSetTimeout,
        gameClearTimeout,
      ),
    (e) => mapErr(e),
  )();
  if (runResult.isErr()) {
    module.cancelStartupTasks?.();
    restoreWindowGlobals();
    return err(runResult.error);
  }
  onRuntimeModule?.(runResult.value);

  return ok(() => {
    if (stopRequested) {
      return;
    }
    stopRequested = true;
    module.cancelStartupTasks?.();
    // Restore the host scheduling APIs before waiting for the native loop to
    // unwind. A replacement preview may be mounted during that grace period;
    // its canvas observer must not inherit the stopped runtime's timers.
    restoreWindowGlobals();
    if (requestRuntimeQuit()) {
      const stopTimerId = realSetTimeout(() => {
        pendingTimerIds.delete(stopTimerId);
        finishStop(true);
      }, RUNTIME_STOP_GRACE_MS);
      pendingTimerIds.add(stopTimerId);
      return;
    }
    finishStop(true);
  });
}

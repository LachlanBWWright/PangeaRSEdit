/**
 * Global window augmentation for Emscripten Module and game-specific APIs.
 *
 * Each Pangea game WASM port exposes a Module object and optional game-specific
 * globals that allow external control of game state (fence collisions, level
 * skipping, terrain file overrides, etc.).
 */

import type { PreviewRuntimeModule } from "../editor/utils/gamePreviewRuntimeTypes";

declare global {
  interface Window {
    /** Emscripten Module object, configured before the game script loads. */
    Module?: {
      canvas?: HTMLCanvasElement;
      locateFile?: (path: string, scriptDirectory: string) => string;
      onRuntimeInitialized?: () => void;
      onAbort?: (reason?: unknown) => void;
      /** Called by Emscripten to report download progress text (e.g. "Downloading data..."). */
      setStatus?: (text: string) => void;
      /** Called by Emscripten with remaining dependency count; 0 means all loaded. */
      monitorRunDependencies?: (left: number) => void;
      ccall?: (
        fn: string,
        returnType: string | null,
        argTypes: string[],
        args: unknown[],
      ) => unknown;
      FS?: PreviewRuntimeModule["FS"];
      [key: string]: unknown;
    };
    __ottoHostPreRun?: boolean;

    // ----- Bugdom: pre-load window globals -----
    BUGDOM_START_LEVEL?: number;
    BUGDOM_TERRAIN_FILE?: string;
    BUGDOM_NO_FENCE_COLLISION?: boolean;

    // ----- Bugdom 2: runtime gameAPI -----
    gameAPI?: {
      setFenceCollisionEnabled: (enabled: boolean) => void;
      setPlayerHealth: (health: number) => void;
      setPlayerLives: (lives: number) => void;
      setStartLevel: (level: number) => void;
      fullHeal: () => void;
      winLevel: () => void;
    };

    // ----- Cro-Mag Rally: runtime GameCheat -----
    GameCheat?: {
      setFenceCollision: (enabled: number) => void;
      getFenceCollision: () => number;
    };

    // ----- Nanosaur: exported functions -----
    SetFenceCollisionsEnabled?: (enabled: number) => void;
    SetCustomTerrainFile?: (path: string) => void;
    ClearCustomTerrainFile?: () => void;
    CheatRestoreHealth?: () => void;
    CheatFillFuel?: () => void;
    CheatGetWeapons?: () => void;

    // ----- Shared multiplayer runtime bridge -----
    PangeaNet?: {
      isEnabled: () => boolean;
      isHost: () => boolean;
      getLocalPlayerIndex: () => number;
      getPlayerCount: () => number;
      getMatchSeed: () => number;
      getMatchIdLow: () => number;
      getMatchIdHigh: () => number;
      sendReliable: (bytes: ArrayBuffer) => boolean;
      sendUnreliable: (bytes: ArrayBuffer) => boolean;
      pollMessage: (maxByteCount: number) => ArrayBuffer | null;
      nowMilliseconds: () => number;
      reportDesync: (
        frame: number,
        localHash: number,
        remoteHash: number,
      ) => void;
      reportMatchEnded: (reason: number) => void;
      reportMatchResult: (resultJson: string) => void;
    };

    PangeaGame_SetNetworkMatchConfig?: (
      json: string,
      byteCount: number,
    ) => void;
    PangeaGame_StartNetworkMatch?: () => void;
    PangeaGame_DebugGetFrameNumber?: () => number;
    PangeaGame_DebugGetLocalPlayerIndex?: () => number;
    PangeaGame_DebugGetPlayerCount?: () => number;
    PangeaGame_DebugIsNetworkMatchRunning?: () => number;
    PangeaGame_DebugHasDesync?: () => number;
    PangeaGame_DebugGetLastSyncHash?: () => number;
    PangeaGame_DebugGetLastVisualEventSequence?: () => number;
    PangeaGame_DebugGetAppliedVisualEventSequence?: () => number;
    PangeaGame_DebugGetDuplicateVisualEventCount?: () => number;
    PangeaGame_DebugGetStaleVisualEventCount?: () => number;
    PangeaGame_DebugGetPlayerPosition?: (
      playerIndex: number,
      outX: number,
      outY: number,
      outZ: number,
    ) => number;
    PangeaGame_DebugSetInputScript?: (json: string, byteCount: number) => void;
  }
}

export {};

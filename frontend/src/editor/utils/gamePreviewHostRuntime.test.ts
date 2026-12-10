import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { err, ok } from "neverthrow";
import { Game } from "@/data/globals/globals";
import { GAME_PORT_CONFIGS } from "./gamePortConfig";
import {
  applyPreviewGlobals,
  buildPreviewAssetBaseUrls,
  createPreviewModule,
  getPreviewTerrainPaths,
  loadPreviewRuntime,
} from "./gamePreviewRuntime";
import type { PreviewRuntimeModule } from "./gamePreviewRuntime";
import type {
  PreviewModuleOptions,
} from "./gamePreviewRuntimeLoader";
import type { PreviewRuntimeFailure } from "./gamePreviewRuntimeTypes";
import { startGamePreview } from "./gamePreviewHostRuntime";

vi.mock("./gamePreviewRuntime", () => ({
  applyPreviewGlobals: vi.fn(() => vi.fn()),
  buildPreviewAssetBaseUrls: vi.fn(() => ["https://assets.test/"]),
  createPreviewModule: vi.fn((options: { canvas: HTMLCanvasElement }) => ({
    canvas: options.canvas,
    arguments: [],
    preRun: [],
    locateFile: () => "",
  })),
  getPreviewTerrainPaths: vi.fn(() => null),
  loadPreviewRuntime: vi.fn(),
}));

function createCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", { configurable: true, value: 640 });
  Object.defineProperty(canvas, "clientHeight", { configurable: true, value: 480 });
  return canvas;
}

function startOptions(canvas: HTMLCanvasElement) {
  return {
    canvas,
    config: GAME_PORT_CONFIGS[Game.CRO_MAG],
    levelNumber: 1,
    currentLevelInfo: undefined,
    terrainDataBytes: null,
    terrainRsrcBytes: null,
    terrainTextureBytes: null,
    runToken: 7,
    normalLaunch: true,
    onStatus: vi.fn(),
    onError: vi.fn(),
    onFailure: vi.fn(),
  };
}

describe("startGamePreview", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        public observe(target: Element): void {
          void target;
        }
        public disconnect(): void {
          void 0;
        }
      },
    );
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) =>
      window.setTimeout(() => callback(performance.now()), 0),
    );
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      window.clearTimeout(id);
    });
    Object.defineProperty(document, "exitFullscreen", {
      configurable: true,
      value: vi.fn().mockResolvedValue(undefined),
    });
    vi.mocked(buildPreviewAssetBaseUrls).mockReturnValue(["https://assets.test/"]);
    vi.mocked(getPreviewTerrainPaths).mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("does not resize an already matching drawing surface or broadcast resize each frame", async () => {
    const canvas = createCanvas();
    const setCanvasSize = vi.fn();
    vi.mocked(loadPreviewRuntime).mockImplementationOnce(async (module) => {
      module.setCanvasSize = setCanvasSize;
      return ok(vi.fn());
    });
    const dispatch = vi.spyOn(window, "dispatchEvent");
    const cleanup = startGamePreview(startOptions(canvas));

    await vi.advanceTimersByTimeAsync(500);

    expect(dispatch.mock.calls.filter(([event]) => event.type === "resize")).toHaveLength(2);
    expect(setCanvasSize).not.toHaveBeenCalled();
    cleanup();
  });

  it.each([7, 8])("starts run %i with reusable asset URLs and restores globals on cleanup", async (runToken) => {
    const canvas = createCanvas();
    const previousModule = {
      canvas,
      arguments: [],
      preRun: [],
      locateFile: () => "previous",
    };
    window.Module = previousModule;
    const cleanupGlobals = vi.fn();
    const stopGame = vi.fn();
    vi.mocked(applyPreviewGlobals).mockReturnValueOnce(cleanupGlobals);
    vi.mocked(loadPreviewRuntime).mockResolvedValueOnce(ok(stopGame));
    const options = { ...startOptions(canvas), runToken };

    const cleanup = startGamePreview(options);
    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    expect(options.onStatus).toHaveBeenCalledWith("Waiting for game canvas...");
    expect(options.onStatus).toHaveBeenCalledWith("Loading runtime script...");
    expect(loadPreviewRuntime).toHaveBeenCalledWith(
      expect.objectContaining({ canvas }),
      "https://assets.test/CroMagRally.js?v=development",
      expect.any(Function),
    );
    expect(canvas.width).toBe(640);
    expect(canvas.height).toBe(480);

    cleanup();
    cleanup();

    expect(stopGame).toHaveBeenCalledTimes(1);
    expect(cleanupGlobals).toHaveBeenCalledTimes(1);
    expect(window.Module).toBe(previousModule);
  });

  it("ignores runtime callbacks that arrive after cleanup", async () => {
    const canvas = createCanvas();
    let runtimeModuleCallback:
      | ((module: PreviewRuntimeModule) => void)
      | undefined;
    let resolveLoad:
      | ((result: Awaited<ReturnType<typeof loadPreviewRuntime>>) => void)
      | undefined;
    vi.mocked(loadPreviewRuntime).mockImplementationOnce(
      async (_module, _scriptUrl, _isCancelled, onModule) => {
        runtimeModuleCallback = onModule;
        return await new Promise((resolve) => {
          resolveLoad = resolve;
        });
      },
    );
    const options = startOptions(canvas);
    const cleanup = startGamePreview(options);
    await vi.advanceTimersByTimeAsync(0);
    cleanup();

    runtimeModuleCallback?.({ canvas, arguments: [], preRun: [], locateFile: () => "" });
    resolveLoad?.(ok(() => undefined));
    await Promise.resolve();

    expect(options.onError).not.toHaveBeenCalled();
    cleanup();
  });

  it("tries the next asset base after a missing script and reports terminal failures", async () => {
    const canvas = createCanvas();
    vi.mocked(buildPreviewAssetBaseUrls).mockReturnValueOnce([
      "https://missing.test/",
      "https://working.test/",
    ]);
    vi.mocked(loadPreviewRuntime)
      .mockResolvedValueOnce(err("404 missing runtime"))
      .mockResolvedValueOnce(err("runtime crashed"));
    const options = startOptions(canvas);

    const cleanup = startGamePreview(options);
    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();
    await Promise.resolve();

    expect(loadPreviewRuntime).toHaveBeenCalledTimes(2);
    expect(options.onError).toHaveBeenCalledWith("runtime crashed");
    cleanup();
  });

  it("preserves typed runtime failures reported by the loaded module", async () => {
    const canvas = createCanvas();
    let reportModuleFailure: ((failure: PreviewRuntimeFailure) => void) | undefined;
    vi.mocked(createPreviewModule).mockImplementationOnce(
      (options: PreviewModuleOptions) => {
        reportModuleFailure = options.onFailure;
        return {
          canvas: options.canvas,
          arguments: [],
          preRun: [],
          locateFile: () => "",
        };
      },
    );
    vi.mocked(loadPreviewRuntime).mockResolvedValueOnce(ok(() => undefined));
    const options = startOptions(canvas);

    const cleanup = startGamePreview(options);
    await vi.advanceTimersByTimeAsync(0);
    await Promise.resolve();

    const failure: PreviewRuntimeFailure = {
      category: "native-adapter",
      code: "runtime.level",
      message: "native level load failed",
    };
    reportModuleFailure?.(failure);

    expect(options.onFailure).toHaveBeenCalledWith(failure);
    cleanup();
  });

  it("does not start a cancelled preview when canvas observation resolves later", async () => {
    const canvas = createCanvas();
    const options = startOptions(canvas);
    const cleanup = startGamePreview(options);

    cleanup();
    await vi.advanceTimersByTimeAsync(0);

    expect(createPreviewModule).not.toHaveBeenCalled();
    expect(loadPreviewRuntime).not.toHaveBeenCalled();
  });

  it("exits fullscreen and emits a resize pulse for the active preview canvas", async () => {
    const canvas = createCanvas();
    const exitFullscreen = document.exitFullscreen;
    let fullscreenCanvas: Element | null = canvas;
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => fullscreenCanvas,
    });
    vi.mocked(loadPreviewRuntime).mockResolvedValueOnce(ok(() => undefined));
    const resizeSpy = vi.spyOn(window, "dispatchEvent");
    const cleanup = startGamePreview(startOptions(canvas));
    document.dispatchEvent(new Event("fullscreenchange"));

    expect(exitFullscreen).toHaveBeenCalled();
    expect(resizeSpy).toHaveBeenCalledWith(expect.any(Event));
    fullscreenCanvas = null;
    cleanup();
  });
});

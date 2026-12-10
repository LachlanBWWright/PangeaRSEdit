import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Game } from "@/data/globals/globals";
import type { MultiplayerRuntimeEvent } from "./utils/gamePreviewRuntimeTypes";
import { OttoLevelType } from "./utils/levelType";
import type { PangeaScriptStatusJS } from "./utils/scriptRuntimeStatus";
import { TestGameDialog } from "./TestGameDialog";

const healthy: PangeaScriptStatusJS = {
  enabled: true, scriptsDisabled: false, configLoaded: true, bundleLoaded: true,
  activeScriptPath: "Data/Scripts/dist/main.lua", lastError: "", errorCount: 0,
  budgetExceededCount: 0, hooksCalledCount: 1, statusComplete: true,
};
let currentStatus = healthy;
let root: Root | null = null;

vi.mock("./utils/scriptRuntimeStatus", async (importOriginal) => {
  const original = await importOriginal<typeof import("./utils/scriptRuntimeStatus")>();
  return { ...original, queryScriptingStatus: () => currentStatus };
});

vi.mock("./GamePreviewHost", () => ({
  GamePreviewHost: function PreviewHost({ levelNumber, onRuntimeEvent }: {
    levelNumber: number;
    onRuntimeEvent?: (event: MultiplayerRuntimeEvent) => void;
  }) {
    useEffect(() => { onRuntimeEvent?.({ type: "runtimeInitialized" }); }, [onRuntimeEvent]);
    return <div>Runtime for level {levelNumber}</div>;
  },
}));

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  document.body.replaceChildren();
  currentStatus = healthy;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function mountRoot(): Root {
  const container = document.createElement("div");
  document.body.append(container);
  const created = createRoot(container);
  root = created;
  return created;
}

function clickLaunchGame() {
  Array.from(document.querySelectorAll("button"))
    .find((button) => button.textContent === "Launch Game")?.click();
}

async function launchPreview() {
  vi.useFakeTimers();
  const mounted = mountRoot();
  await act(async () => mounted.render(<TestGameDialog open onOpenChange={() => undefined}
    gameType={Game.OTTO_MATIC} levelNumber={0} onLevelNumberChange={() => undefined}
    terrainDataBytes={null} terrainRsrcBytes={null} terrainTextureBytes={null}
    customFiles={[{ path: "Data/Scripts/dist/main.lua", data: new Uint8Array() }]} />));
  const launch = Array.from(document.querySelectorAll("button")).find((button) => button.textContent === "Launch Game");
  expect(launch).toBeDefined();
  await act(async () => launch?.click());
  await act(async () => vi.advanceTimersByTimeAsync(500));
}

it("does not let historical hook dispatches pass a failed reload, and replaces its diagnostic after recovery", async () => {
  currentStatus = { ...healthy, hooksCalledCount: 500, lastError: "candidate.lua:2: syntax error", errorCount: 1 };
  await launchPreview();
  expect(document.body.textContent).toContain("Runtime check failed");
  expect(document.body.textContent).toContain("candidate.lua:2: syntax error");
  expect(document.body.textContent).not.toContain("Runtime smoke check passed");

  currentStatus = { ...healthy, errorCount: 1, hooksCalledCount: 0 };
  await act(async () => vi.advanceTimersByTimeAsync(500));
  expect(document.body.textContent).toContain("Waiting for hook dispatch");
  expect(document.body.textContent).not.toContain("candidate.lua:2: syntax error");

  currentStatus = { ...healthy, errorCount: 1 };
  await act(async () => vi.advanceTimersByTimeAsync(500));
  expect(document.body.textContent).toContain("Running after earlier errors");
  expect(document.body.textContent).not.toContain("Runtime smoke check passed");
});

it("removes a previously passing smoke check when the host disables scripts", async () => {
  await launchPreview();
  expect(document.body.textContent).toContain("Runtime smoke check passed");
  currentStatus = { ...healthy, scriptsDisabled: true, errorCount: 10 };
  await act(async () => vi.advanceTimersByTimeAsync(500));
  expect(document.body.textContent).toContain("Scripts disabled");
  expect(document.body.textContent).not.toContain("Runtime smoke check passed");
});

it("checks the selected level before mounting its preview runtime", async () => {
  const mounted = mountRoot();
  const canLaunchLevel = vi.fn((level: number) => level !== OttoLevelType.BlobBoss);
  const render = (levelNumber: number) => mounted.render(
    <TestGameDialog
      open
      onOpenChange={vi.fn()}
      gameType={Game.OTTO_MATIC}
      levelNumber={levelNumber}
      onLevelNumberChange={vi.fn()}
      canLaunchLevel={canLaunchLevel}
      terrainDataBytes={null}
      terrainRsrcBytes={null}
      terrainTextureBytes={null}
    />,
  );

  await act(async () => render(OttoLevelType.BlobBoss));
  await act(async () => clickLaunchGame());
  expect(canLaunchLevel).toHaveBeenLastCalledWith(OttoLevelType.BlobBoss);
  expect(document.body.textContent).not.toContain("Runtime for level");

  await act(async () => render(OttoLevelType.EarthFarm));
  await act(async () => clickLaunchGame());
  expect(canLaunchLevel).toHaveBeenLastCalledWith(OttoLevelType.EarthFarm);
  expect(document.body.textContent).toContain("Runtime for level 0");
});

it("checks a requested stage switch before restarting the running preview", async () => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  const mounted = mountRoot();
  const canLaunchLevel = vi.fn((level: number) => level !== OttoLevelType.BlobBoss);
  const onLevelNumberChange = vi.fn();
  await act(async () => mounted.render(
    <TestGameDialog
      open
      onOpenChange={vi.fn()}
      gameType={Game.OTTO_MATIC}
      levelNumber={OttoLevelType.EarthFarm}
      onLevelNumberChange={onLevelNumberChange}
      canLaunchLevel={canLaunchLevel}
      terrainDataBytes={null}
      terrainRsrcBytes={null}
      terrainTextureBytes={null}
    />,
  ));
  await act(async () => clickLaunchGame());
  await act(async () => {
    document.getElementById("game-level-select")?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
    );
  });
  const blobBoss = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
    .find((option) => option.textContent?.includes("Blob Boss"));
  expect(blobBoss).toBeDefined();
  await act(async () => blobBoss?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })));

  expect(canLaunchLevel).toHaveBeenLastCalledWith(OttoLevelType.BlobBoss);
  expect(onLevelNumberChange).not.toHaveBeenCalled();
  expect(document.body.textContent).toContain("Runtime for level 0");
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

/**
 * End-to-end screenshot tests that verify the multiplayer canvas appears and
 * the game is running after a real host/guest start flow. The mock API bypasses
 * the real backend, but both pages still join the same lobby and transition to
 * the started state before the screenshots are taken.
 *
 * Requires the Vite dev server to be running so the game WASM files are
 * served at /PangeaRSEdit/generated/pangea-ports/wasm/…
 */
import * as path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { z } from "zod";

const screenshotsDir = path.resolve(import.meta.dirname, "../../screenshots");

interface MockLobbyPlayer {
  participantId: string;
  displayName: string;
  playerIndex: number;
  isHost: boolean;
  isReady: boolean;
  joinedAt: string;
  lastSeenAt: string;
}

interface MockLobbyState {
  id: string;
  gameId: string;
  mode: string;
  trackOrLevel: string;
  tagDurationMinutes: number;
  maxPlayers: number;
  hostParticipantId: string;
  joinCode: string;
  state: string;
  createdAt: string;
  expiresAt: string;
  players: MockLobbyPlayer[];
  participantId: string;
  matchConfig?: {
    lobbyId: string;
    matchId: string;
    gameId: string;
    mode: string;
    trackOrLevel: string;
    seed: number;
    tagDurationMinutes: number;
    hostPlayerIndex: number;
    maxPlayers: number;
    requiredProtocolVersion: number;
    requiredRuntimeVersion: string;
    hostParticipantId: string;
    players: {
      participantId: string;
      playerIndex: number;
      displayName: string;
      connectionState: string;
    }[];
  };
}

interface MockBackendState {
  lobby: MockLobbyState | null;
}

const nowIso = "2026-05-16T00:00:00.000Z";
const laterIso = "2026-05-16T01:00:00.000Z";
const lobbyId = "00000000-0000-4000-8000-000000000aaa";
const joinCode = "PLAY01";
const hostParticipantId = "00000000-0000-4000-8000-000000000bbb";
const guestParticipantId = "00000000-0000-4000-8000-000000000ccc";

function withParticipant(
  lobby: MockLobbyState,
  participantId: string,
): Record<string, unknown> {
  return {
    id: lobbyId,
    gameId: lobby.gameId,
    mode: lobby.mode,
    trackOrLevel: lobby.trackOrLevel,
    tagDurationMinutes: lobby.tagDurationMinutes,
    maxPlayers: lobby.maxPlayers,
    isPublic: true,
    hostParticipantId: lobby.hostParticipantId,
    joinCode: lobby.joinCode,
    state: lobby.state,
    createdAt: lobby.createdAt,
    expiresAt: lobby.expiresAt,
    players: lobby.players,
    participantId,
    matchConfig: lobby.matchConfig,
  };
}

function toLobbySummary(lobby: MockLobbyState): Record<string, unknown> {
  return {
    id: lobby.id,
    gameId: lobby.gameId,
    mode: lobby.mode,
    trackOrLevel: lobby.trackOrLevel,
    tagDurationMinutes: lobby.tagDurationMinutes,
    maxPlayers: lobby.maxPlayers,
    isPublic: true,
    joinCode: lobby.joinCode,
    state: lobby.state,
    playerCount: lobby.players.length,
    canJoin: lobby.state === "open" && lobby.players.length < lobby.maxPlayers,
    createdAt: lobby.createdAt,
    expiresAt: lobby.expiresAt,
  };
}

function createInitialLobby(
  gameId: string,
  trackOrLevel: string,
  displayName: string,
): MockLobbyState {
  const hostPlayer: MockLobbyPlayer = {
    participantId: hostParticipantId,
    displayName,
    playerIndex: 0,
    isHost: true,
    isReady: false,
    joinedAt: nowIso,
    lastSeenAt: nowIso,
  };
  return {
    id: lobbyId,
    gameId,
    mode: "multiplayerRace",
    trackOrLevel,
    tagDurationMinutes: 3,
    maxPlayers: 2,
    hostParticipantId,
    joinCode,
    state: "open",
    createdAt: nowIso,
    expiresAt: laterIso,
    players: [hostPlayer],
    participantId: hostParticipantId,
  };
}

const bodySchema = z
  .object({
    displayName: z.string().optional(),
    gameId: z.string().optional(),
    isReady: z.boolean().optional(),
    trackOrLevel: z.string().optional(),
  })
  .passthrough();

async function installMockApi(
  page: Page,
  state: MockBackendState,
  participantId: string,
): Promise<void> {
  await page.addInitScript(() => {
    localStorage.setItem("pangea-feature-flags", JSON.stringify({ multiplayer: true, multiplayerDebug: true }));
  });
  await page.route("**/api/multiplayer/lobbies**", async (route) => {
    const request = route.request();
    const method = request.method();
    const url = new URL(request.url());
    const pathname = url.pathname;
    const rawBody = request.postData() ?? "{}";
    const body = bodySchema.safeParse(JSON.parse(rawBody)).data ?? {};

    const json = async (data: unknown) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(data),
      });

    if (method === "POST" && pathname.endsWith("/api/multiplayer/lobbies")) {
      const gameId = body.gameId ?? "cromagrally";
      const trackOrLevel = body.trackOrLevel ?? "1";
      const displayName = body.displayName ?? "Host";
      state.lobby = createInitialLobby(gameId, trackOrLevel, displayName);
      await json(withParticipant(state.lobby, participantId));
      return;
    }

    if (method === "GET" && pathname.endsWith("/api/multiplayer/lobbies")) {
      const lobby = state.lobby;
      await json({
        items: lobby ? [toLobbySummary(lobby)] : [],
      });
      return;
    }

    if (
      method === "GET" &&
      [lobbyId, `by-code/${joinCode}`].some((key) => pathname.endsWith(`/api/multiplayer/lobbies/${key}/preview`))
    ) {
      const lobby = state.lobby;
      if (!lobby) {
        await route.fulfill({ status: 404, body: "{}" });
        return;
      }
      await json({
        id: lobby.id,
        gameId: lobby.gameId,
        mode: lobby.mode,
        trackOrLevel: lobby.trackOrLevel,
        tagDurationMinutes: lobby.tagDurationMinutes,
        maxPlayers: lobby.maxPlayers,
        state: lobby.state,
        playerCount: lobby.players.length,
        canJoin: lobby.state === "open" && lobby.players.length < lobby.maxPlayers,
      });
      return;
    }

    if (
      method === "POST" &&
      pathname.endsWith(`/api/multiplayer/lobbies/${lobbyId}/join`)
    ) {
      const lobby = state.lobby;
      if (!lobby) {
        await route.fulfill({ status: 404, body: "{}" });
        return;
      }
      const displayName = body.displayName ?? "Guest";
      const hasGuest = lobby.players.some(
        (player) => player.participantId === guestParticipantId,
      );
      if (!hasGuest) {
        lobby.players.push({
          participantId: guestParticipantId,
          displayName,
          playerIndex: 1,
          isHost: false,
          isReady: false,
          joinedAt: nowIso,
          lastSeenAt: nowIso,
        });
      }
      await json(withParticipant(lobby, participantId));
      return;
    }

    if (
      method === "POST" &&
      pathname.endsWith(`/api/multiplayer/lobbies/${lobbyId}/ready`)
    ) {
      const lobby = state.lobby;
      if (!lobby) {
        await route.fulfill({ status: 404, body: "{}" });
        return;
      }
      const isReady = body.isReady === true;
      lobby.players = lobby.players.map((player) =>
        player.participantId === participantId
          ? { ...player, isReady, lastSeenAt: nowIso }
          : player,
      );
      await json(withParticipant(lobby, participantId));
      return;
    }

    if (
      method === "POST" &&
      pathname.endsWith(`/api/multiplayer/lobbies/${lobbyId}/start`)
    ) {
      const lobby = state.lobby;
      if (!lobby) {
        await route.fulfill({ status: 404, body: "{}" });
        return;
      }
      lobby.state = "started";
      lobby.matchConfig = {
        lobbyId: lobby.id,
        matchId: "00000000-0000-4000-8000-000000000ccc",
        gameId: lobby.gameId,
        mode: lobby.mode,
        trackOrLevel: lobby.trackOrLevel,
        seed: 99999,
        tagDurationMinutes: lobby.tagDurationMinutes,
        hostPlayerIndex: 0,
        maxPlayers: lobby.maxPlayers,
        requiredProtocolVersion: 1,
        requiredRuntimeVersion: "host-authoritative-v2",
        hostParticipantId,
        players: lobby.players.map((p) => ({
          participantId: p.participantId,
          playerIndex: p.playerIndex,
          displayName: p.displayName,
          connectionState: "connected",
        })),
      };
      await json(withParticipant(lobby, participantId));
      return;
    }

    if (method === "POST") {
      const lobby = state.lobby;
      if (!lobby) {
        await route.fulfill({ status: 404, body: "{}" });
        return;
      }
      await json(withParticipant(lobby, participantId));
      return;
    }

    await route.fallback();
  });
}

async function waitForGameAndScreenshot(
  page: Page,
  screenshotName: string,
): Promise<void> {
  // Wait for the game canvas to mount (rendered when activeMatchConfig is set).
  const canvas = page.getByLabel("Multiplayer game", { exact: true });
  await expect(canvas).toBeVisible({ timeout: 10_000 });

  await expect.poll(
    () => page.evaluate(() => window.Module?.calledRun ?? false),
    { timeout: 60_000, message: "Game runtime must initialize" },
  ).toBe(true);

  // Full-page screenshot capturing the canvas in context
  await page.screenshot({
    path: path.join(screenshotsDir, screenshotName),
    fullPage: false,
  });
}

test.describe("Multiplayer game launch", () => {
  test.describe.configure({ timeout: 120_000 });

  test("Cro-Mag Rally launches after host and guest start", async ({
    browser,
  }) => {
    const state: MockBackendState = { lobby: null };
    const hostContext = await browser.newContext();
    const guestContext = await browser.newContext();
    const hostPage = await hostContext.newPage();
    const guestPage = await guestContext.newPage();

    await installMockApi(hostPage, state, hostParticipantId);
    await installMockApi(guestPage, state, guestParticipantId);

    await hostPage.goto("/PangeaRSEdit/?multiplayerMockHub=1");
    await guestPage.goto("/PangeaRSEdit/?multiplayerMockHub=1");
    await hostPage.getByRole("link", { name: "Multiplayer" }).click();
    await guestPage.getByRole("link", { name: "Multiplayer" }).click();
    await expect(
      hostPage.getByRole("heading", { name: "Find a Lobby" }),
    ).toBeVisible();
    await expect(
      guestPage.getByRole("heading", { name: "Find a Lobby" }),
    ).toBeVisible();
    await hostPage.getByRole("button", { name: "Create Lobby" }).first().click();
    await hostPage.locator('[role="dialog"]').getByRole("combobox").first().click();
    await hostPage.getByRole("option", { name: "Cro-Mag Rally" }).click();
    await hostPage.locator("#multiplayer-create-display-name").fill("Host");
    await hostPage
      .locator('[role="dialog"]')
      .getByRole("button", { name: "Create Lobby" })
      .click();
    await expect(hostPage.getByText(joinCode, { exact: true }).first()).toBeVisible();

    await guestPage.getByRole("button", { name: "Join by code" }).click();
    await guestPage.getByLabel("Display name").fill("Guest");
    await guestPage.getByLabel("Join code").fill(joinCode);
    await guestPage.getByRole("dialog").getByRole("button", { name: "Join lobby" }).click();
    await expect(guestPage.getByRole("button", { name: "Leave Lobby" })).toBeVisible();

    await hostPage.getByRole("button", { name: "Ready up" }).click();
    await guestPage.getByRole("button", { name: "Ready up" }).click();
    await hostPage.getByRole("button", { name: "More match actions" }).click();
    await hostPage.getByRole("menuitem", { name: "Start Anyway", exact: true }).click();

    await expect.poll(() => state.lobby?.state).toBe("started");
    await waitForGameAndScreenshot(
      hostPage,
      "multiplayer-cromag-in-progress.png",
    );

    await hostContext.close();
    await guestContext.close();
  });

  test("Nanosaur 2 launches after host and guest start", async ({
    browser,
  }) => {
    const state: MockBackendState = { lobby: null };
    const hostContext = await browser.newContext();
    const guestContext = await browser.newContext();
    const hostPage = await hostContext.newPage();
    const guestPage = await guestContext.newPage();

    await installMockApi(hostPage, state, hostParticipantId);
    await installMockApi(guestPage, state, guestParticipantId);

    await hostPage.goto("/PangeaRSEdit/?multiplayerMockHub=1");
    await guestPage.goto("/PangeaRSEdit/?multiplayerMockHub=1");
    await hostPage.getByRole("link", { name: "Multiplayer" }).click();
    await guestPage.getByRole("link", { name: "Multiplayer" }).click();
    await expect(
      hostPage.getByRole("heading", { name: "Find a Lobby" }),
    ).toBeVisible();
    await expect(
      guestPage.getByRole("heading", { name: "Find a Lobby" }),
    ).toBeVisible();
    await hostPage.getByRole("button", { name: "Create Lobby" }).first().click();
    await hostPage.locator('[role="dialog"]').getByRole("combobox").first().click();
    await hostPage.getByRole("option", { name: "Nanosaur 2" }).click();
    await hostPage.locator("#multiplayer-create-display-name").fill("Host");
    await hostPage
      .locator('[role="dialog"]')
      .getByRole("button", { name: "Create Lobby" })
      .click();
    await expect(hostPage.getByText(joinCode, { exact: true }).first()).toBeVisible();

    await guestPage.getByRole("button", { name: "Join by code" }).click();
    await guestPage.getByLabel("Display name").fill("Guest");
    await guestPage.getByLabel("Join code").fill(joinCode);
    await guestPage.getByRole("dialog").getByRole("button", { name: "Join lobby" }).click();
    await expect(guestPage.getByRole("button", { name: "Leave Lobby" })).toBeVisible();

    await hostPage.getByRole("button", { name: "Ready up" }).click();
    await guestPage.getByRole("button", { name: "Ready up" }).click();
    await hostPage.getByRole("button", { name: "More match actions" }).click();
    await hostPage.getByRole("menuitem", { name: "Start Anyway", exact: true }).click();

    await expect.poll(() => state.lobby?.state).toBe("started");
    await waitForGameAndScreenshot(
      hostPage,
      "multiplayer-nanosaur2-in-progress.png",
    );

    await hostContext.close();
    await guestContext.close();
  });
});

export function runtimeLevelNumber(gameId: string, editorLevelNumber: number): number {
  // Cro-Mag launches with a one-based track number, but Lua and level config use gTrackNum.
  return gameId === "CroMagRally-Android" && editorLevelNumber > 0
    ? editorLevelNumber - 1
    : editorLevelNumber;
}

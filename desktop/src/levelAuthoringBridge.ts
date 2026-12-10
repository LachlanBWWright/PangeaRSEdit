import { randomUUID } from "node:crypto";
import { ipcMain, type BrowserWindow } from "electron";
import { err, ok, type Result } from "neverthrow";
import { levelAuthoringResponse, type HostError, type LevelAuthoringName } from "@pangea/desktop-contracts";
import { failure } from "./files.ts";
import { APP_ORIGIN } from "./protocol.ts";

export function createLevelAuthoringBridge(getWindow: () => BrowserWindow | null) {
  const pending = new Map<string, (result: Result<unknown, HostError>) => void>();
  ipcMain.on("pangea:level-authoring-result", (event, input: unknown) => {
    const owner = getWindow();
    if (!owner || event.sender !== owner.webContents || event.senderFrame !== owner.webContents.mainFrame
      || !event.senderFrame?.url.startsWith(`${APP_ORIGIN}/`)) return;
    const parsed = levelAuthoringResponse.safeParse(input);
    if (!parsed.success) return;
    const { id, result } = parsed.data;
    pending.get(id)?.(result.ok ? ok(result.value) : err(result.error));
  });
  return (name: LevelAuthoringName, args: unknown): Promise<Result<unknown, HostError>> => {
    const owner = getWindow();
    if (!owner || owner.isDestroyed()) return Promise.resolve(err(failure("Open the editor window first.", "unavailable")));
    if (pending.size) return Promise.resolve(err(failure("An authoring operation is already running.", "busy")));
    const id = randomUUID();
    return new Promise((resolve) => {
      const timer = setTimeout(() => finish(err(failure("The editor did not acknowledge the operation. Inspect the project before retrying.", "timeout"))), 90000);
      const finish = (result: Result<unknown, HostError>) => {
        clearTimeout(timer);
        pending.delete(id);
        resolve(result);
      };
      pending.set(id, finish);
      owner.webContents.send("pangea:level-authoring", { id, name, args });
    });
  };
}

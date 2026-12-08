import { toast } from "sonner";
import { GAME_KEY_TO_ENUM, type Level } from "@/data/levels";
import { getFeatureFlags } from "@/config/featureFlags";
import { parseRuntimeLevelForValidation, validateRuntimeLevelForStage } from "@/data/level-io/levelValidationGate";
import type { Game } from "@/data/globals/globals";
import {
  downloadLevelArchive,
  fetchPlayBytes,
  triggerBrowserDownload,
} from "@/pages/DownloadLevels/downloadLevelUtils";

export type PlayInBrowser = (
    game: Game,
    levelNumber: number,
    dataBytes: Uint8Array | null,
    rsrcBytes: Uint8Array | null,
    canLaunchLevel?: (levelNumber: number) => boolean,
  ) => void;

export interface PlayInBrowserHandlerArgs {
  readonly level: Level;
  readonly onPlayInBrowser: PlayInBrowser;
  readonly setIsFetchingPlay: (value: boolean) => void;
}

/** Maps a level difficulty label to the badge colors used in the level list. */
export function difficultyClass(difficulty: Level["difficulty"]): string {
  if (difficulty === "Easy") {
    return "bg-green-900 text-green-300";
  }

  if (difficulty === "Medium") {
    return "bg-yellow-900 text-yellow-300";
  }

  return "bg-red-900 text-red-300";
}

/** Returns true when the level has a known game key and a preview level number. */
export function isPlayableLevel(level: Level): boolean {
  return (
    GAME_KEY_TO_ENUM[level.game] !== undefined &&
    level.previewLevelNumber !== undefined
  );
}

/** Creates a click handler that downloads a level archive and surfaces the result. */
export function createDownloadHandler(level: Level): () => void {
  return () => {
    void downloadLevelArchive(level).match(
      ({ data, zipName }) => {
        triggerBrowserDownload(data, zipName);
        toast.success(`Downloaded ${zipName}`);
      },
      (error) => toast.error(`Download failed: ${error}`),
    );
  };
}

/** Creates a click handler that loads preview bytes and starts browser playback. */
export function createPlayInBrowserHandler({
  level,
  onPlayInBrowser,
  setIsFetchingPlay,
}: PlayInBrowserHandlerArgs): () => void {
  return () => {
    const gameEnum = GAME_KEY_TO_ENUM[level.game];
    if (gameEnum === undefined || level.previewLevelNumber === undefined) {
      return;
    }

    const levelNumber = level.previewLevelNumber;
    setIsFetchingPlay(true);
    void fetchPlayBytes(level.terFile, level.rsrcFile)
      .match(
        async ([dataBytes, rsrcBytes]) => {
          if (!getFeatureFlags().levelValidation) {
            onPlayInBrowser(gameEnum, levelNumber, dataBytes, rsrcBytes);
            return;
          }
          const parsed = await parseRuntimeLevelForValidation(gameEnum, dataBytes, rsrcBytes);
          if (parsed.isErr()) {
            toast.error(`Level validation failed: ${parsed.error}`);
            return;
          }
          const data = parsed.value;
          const canLaunchLevel = (selectedLevel: number) => {
            const result = validateRuntimeLevelForStage(data, gameEnum, { levelNumber: selectedLevel, purpose: "preview" });
            if (result.isErr()) toast.error(`Level validation failed: ${result.error}`);
            return result.isOk();
          };
          if (canLaunchLevel(levelNumber)) onPlayInBrowser(gameEnum, levelNumber, dataBytes, rsrcBytes, canLaunchLevel);
        },
        (error) => {
          toast.error(`Failed to load level for playback: ${error}`);
        },
      )
      .finally(() => {
        setIsFetchingPlay(false);
      });
  };
}

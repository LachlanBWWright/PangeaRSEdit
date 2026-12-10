import {
  Boxes,
  Bug,
  ClipboardList,
  Database,
  FileSearch,
  FlaskConical,
  Network,
  Scan,
  Settings,
  ShieldCheck,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAtomValue } from "jotai";
import { desktopActiveDocumentAtom, desktopProjectDirtyAtom } from "@/platform/desktop/projectState";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setFeatureFlags, type FeatureFlags } from "@/config/featureFlags";
import { useFeatureFlags } from "@/config/useFeatureFlags";

function saveFeatureFlags(flags: FeatureFlags): void {
  setFeatureFlags(flags).match(
    () => undefined,
    (error) => toast.error(error.message),
  );
}

export function SettingsMenu() {
  const featureFlags = useFeatureFlags();
  const activeDocument = useAtomValue(desktopActiveDocumentAtom);
  const dirty = useAtomValue(desktopProjectDirtyAtom);
  const engineHasEdits = activeDocument?.kind === "engine" && dirty;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md text-white hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
        aria-label="Open settings"
      >
        <Settings className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 border-slate-700 bg-slate-800 p-2 text-slate-100"
      >
        <DropdownMenuLabel className="pb-2 pt-1">
          <span>Settings</span>
          <p className="mt-1 text-xs leading-4 text-amber-300">
            These features are incomplete and still in active development. They
            are unfinished and not functional
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-700" />
        {import.meta.env.DEV && <DropdownMenuCheckboxItem
          checked={featureFlags.importAnyType}
          onCheckedChange={(importAnyType) =>
            saveFeatureFlags({ ...featureFlags, importAnyType })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <FileSearch className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <span>
            <span className="block font-medium">Import any type</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show a file picker with a manual parser selection.
            </span>
          </span>
        </DropdownMenuCheckboxItem>}
        <DropdownMenuCheckboxItem
          checked={featureFlags.levelValidation}
          onCheckedChange={(levelValidation) =>
            saveFeatureFlags({ ...featureFlags, levelValidation })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <ShieldCheck className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <span className="block font-medium">Strict level validation</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Block playback and downloads when validation fails.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.multiplayer}
          onCheckedChange={(multiplayer) =>
            saveFeatureFlags({ ...featureFlags, multiplayer })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <Network className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <span className="block font-medium">Show multiplayer</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show multiplayer navigation and enable online lobbies.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.multiplayerDebug}
          onCheckedChange={(multiplayerDebug) =>
            saveFeatureFlags({ ...featureFlags, multiplayerDebug })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <Bug className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" />
          <span>
            <span className="block font-medium">Multiplayer debugging</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show runtime diagnostics and enable multiplayer transport test controls.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.scripting}
          onCheckedChange={(scripting) =>
            saveFeatureFlags({ ...featureFlags, scripting })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <FlaskConical className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <span className="block font-medium">Show scripting</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show experimental scripting tools in the level editor.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.luaEngine}
          disabled={engineHasEdits}
          onCheckedChange={(luaEngine) => saveFeatureFlags({ ...featureFlags, luaEngine })}
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <FlaskConical className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span><span className="block font-medium">Lua Engine level editor</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">{engineHasEdits ? "Download your package or leave the workspace before disabling." : "Edit engine scenes and try existing terrain in the experimental Lua engine."}</span></span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.itemModelMappingPreview}
          onCheckedChange={(itemModelMappingPreview) =>
            saveFeatureFlags({ ...featureFlags, itemModelMappingPreview })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <Boxes className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <span className="block font-medium">Show item model preview</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show the experimental terrain and spline item mapping preview.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.itemModelFootprints}
          onCheckedChange={(itemModelFootprints) =>
            saveFeatureFlags({ ...featureFlags, itemModelFootprints })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <Scan className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <span>
            <span className="block font-medium">2D item model footprints</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Size and position item markers using their model bounds.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.scriptItemDemoLevels}
          onCheckedChange={(scriptItemDemoLevels) =>
            saveFeatureFlags({ ...featureFlags, scriptItemDemoLevels })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <WandSparkles className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <span className="block font-medium">Show script item demos</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Show mostly blank demo levels with custom scripted models.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.sampleScriptingLevels}
          onCheckedChange={(sampleScriptingLevels) => saveFeatureFlags({ ...featureFlags, sampleScriptingLevels })}
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <WandSparkles className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span><span className="block font-medium">Sample scripting levels</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">Show playable level variants with Lua examples. Opening a sample enables scripting.</span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.levelMetadata}
          onCheckedChange={(levelMetadata) =>
            saveFeatureFlags({ ...featureFlags, levelMetadata })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <ClipboardList className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <span>
            <span className="block font-medium">Show level metadata</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Enable editable per-level behavior metadata and Meta resources.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={featureFlags.levelOutputCache}
          onCheckedChange={(levelOutputCache) =>
            saveFeatureFlags({ ...featureFlags, levelOutputCache })
          }
          onSelect={(event) => event.preventDefault()}
          className="items-start py-2 focus:bg-slate-700/60"
        >
          <Database className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <span>
            <span className="block font-medium">Level output cache</span>
            <span className="mt-0.5 block text-xs leading-4 text-slate-400">
              Cache generated level output to speed up repeated saves and downloads.
            </span>
          </span>
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { importScriptWav, listScriptAudio } from "./scriptAudioAssets";
import type { ScriptWorkspaceState } from "./scriptWorkspaceStateTypes";
import type { UpdateScriptWorkspace } from "./useScriptWorkspace";

export function ScriptAudioAssetsPanel({ workspace, update, onError }: {
  workspace: ScriptWorkspaceState;
  update: UpdateScriptWorkspace;
  onError: (message: string) => void;
}) {
  const picker = useId();
  const description = useId();
  const audio = listScriptAudio(workspace);
  return <section className="grid gap-2">
    <h3>Script audio</h3>
    <label htmlFor={picker} className="text-xs">Import WAV</label>
    <Input id={picker} type="file" accept=".wav" aria-describedby={description} onChange={(event) => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = "";
      if (!file) return;
      void importScriptWav(file, update).then((result) => {
        if (result.isErr()) onError(result.error);
      });
    }} />
    <p id={description} className="workbench-muted">16-bit PCM, mono or stereo, up to 2 MiB.</p>
    {audio.length > 0 && <ul className="grid gap-1 text-xs">
      {audio.map(({ sound }) => <li key={sound}><code className="break-all">pangea.audio.play("{sound}")</code></li>)}
    </ul>}
  </section>;
}

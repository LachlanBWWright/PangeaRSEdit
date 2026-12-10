import { err, ok, ResultAsync } from "neverthrow";
import { z } from "zod";
import type { ScriptWorkspaceState } from "./scriptWorkspaceStateTypes";
import type { UpdateScriptWorkspace } from "./useScriptWorkspace";

const audioId = /^[a-z0-9][a-z0-9_-]{0,47}$/;
const audioPath = /^Data\/Scripts\/assets\/audio\/([a-z0-9][a-z0-9_-]{0,47})\.wav$/;
const audioIdSchema = z.string().regex(audioId);
const maxWavBytes = 2 * 1024 * 1024;

export function scriptAudioPath(id: string) {
  return `Data/Scripts/assets/audio/${id}.wav`;
}

export function listScriptAudio(state: Pick<ScriptWorkspaceState, "assets">) {
  return Object.values(state.assets).flatMap((asset) => {
    const id = audioPath.exec(asset.path)?.[1];
    return id ? [{ id, sound: `custom.${id}`, path: asset.path, bytes: asset.bytes.byteLength }] : [];
  });
}

export function validateScriptWav(path: string, bytes: Uint8Array) {
  const invalid = () => err(`${path}: use a 16-bit PCM WAV with one or two channels, 8–48 kHz, and a maximum size of 2 MiB.`);
  if (!audioPath.test(path) || bytes.byteLength < 44 || bytes.byteLength > maxWavBytes) return invalid();
  const wav = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (wav.getUint32(0) !== 0x52494646 || wav.getUint32(8) !== 0x57415645
    || wav.getUint32(4, true) + 8 !== wav.byteLength) return invalid();

  let frameBytes = 0;
  let sampleBytes = 0;
  let offset = 12;
  while (offset + 8 <= wav.byteLength) {
    const kind = wav.getUint32(offset);
    const length = wav.getUint32(offset + 4, true);
    const start = offset + 8;
    offset = start + length + (length % 2);
    if (offset > wav.byteLength) return invalid();
    if (kind === 0x666d7420) {
      if (frameBytes || length < 16) return invalid();
      const channels = wav.getUint16(start + 2, true);
      const rate = wav.getUint32(start + 4, true);
      frameBytes = channels * 2;
      if (wav.getUint16(start, true) !== 1 || (channels !== 1 && channels !== 2)
        || rate < 8000 || rate > 48000 || wav.getUint16(start + 14, true) !== 16
        || wav.getUint16(start + 12, true) !== frameBytes
        || wav.getUint32(start + 8, true) !== rate * frameBytes) return invalid();
    }
    if (kind === 0x64617461) {
      if (!frameBytes || sampleBytes || !length || length % frameBytes !== 0) return invalid();
      sampleBytes = length;
    }
  }
  return offset === wav.byteLength && sampleBytes > 0 ? ok(true) : invalid();
}

export function setScriptAudio(workspace: ScriptWorkspaceState, id: string, bytes: Uint8Array) {
  return makeScriptAudio(id, bytes).map((asset) => withScriptAudio(workspace, asset));
}

function makeScriptAudio(id: string, bytes: Uint8Array) {
  if (!audioIdSchema.safeParse(id).success) return err("Use a lowercase audio ID containing letters, numbers, hyphens, or underscores.");
  const path = scriptAudioPath(id);
  return validateScriptWav(path, bytes).map(() => ({ path, bytes, sourceName: `${id}.wav` }));
}

function withScriptAudio(workspace: ScriptWorkspaceState, asset: { path: string; bytes: Uint8Array; sourceName: string }) {
  return {
    ...workspace,
    assets: { ...workspace.assets, [asset.path]: asset },
  };
}

export async function importScriptWav(file: File, update: UpdateScriptWorkspace) {
  if (file.size > maxWavBytes) return err("The WAV file exceeds 2 MiB.");
  const id = file.name.toLowerCase().replace(/\.wav$/, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^[-_]+/, "").slice(0, 48);
  const loaded = await ResultAsync.fromPromise(file.arrayBuffer(), () => "Could not read the WAV file.");
  if (loaded.isErr()) return err(loaded.error);
  const asset = makeScriptAudio(id, new Uint8Array(loaded.value));
  return asset.map((value) => { update((workspace) => withScriptAudio(workspace, value)); });
}

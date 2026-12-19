import type { Updater } from "use-immer";
import type { Game } from "@/data/globals/globals";
import type { TerrainData } from "@/python/structSpecs/LevelTypes";
import {
  getMetadataPropertyValue,
  hasMetadataProperty,
  resetMetadataProperty,
  updateMetadataProperty,
} from "./metadataResource";
import { MetadataRuleEditor } from "./MetadataRuleEditor";
import { getMetadataRuleValueLabel, type MetadataRule } from "./levelMetadataRules";
import { MetadataSettingLabel } from "./MetadataSettingLabel";
import { getDeterminedValue, type MetadataGroupState, type MetadataResource } from "./metadataRuleSections";

export function MetadataRow({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-3 border-b border-slate-700 py-2 last:border-b-0">
      <dt className="text-sm font-medium text-slate-300">{label}</dt>
      <dd className="break-words text-sm text-slate-100">{value}</dd>
    </div>
  );
}

interface MetadataSettingRowProps {
  readonly game: Game;
  readonly identity: string;
  readonly metadataResource: MetadataResource;
  readonly rule: MetadataRule;
  readonly groupState?: MetadataGroupState;
  readonly setTerrainData: Updater<TerrainData>;
}

export function MetadataSettingRow({ game, identity, metadataResource, rule, groupState, setTerrainData }: MetadataSettingRowProps) {
  const defaultValue = rule.defaultValue ?? rule.value;
  const isLockedByPreset = rule.groupRole === "determined" && groupState?.isPresetSelected === true;
  const isOverridden = !isLockedByPreset && hasMetadataProperty(metadataResource, rule.key);
  const value = getDeterminedValue(rule, metadataResource, groupState);
  const reset = () => resetMetadataProperty(setTerrainData, rule.key);
  const update = (nextValue: string) => updateMetadataProperty(setTerrainData, game, identity, rule.key, nextValue);

  return (
    <tr className="border-b border-slate-800 last:border-b-0">
      <td className="min-w-64 px-3 py-2 font-medium text-slate-200">
        <MetadataSettingLabel
          game={game}
          isLockedByPreset={isLockedByPreset}
          isOverridden={isOverridden}
          presetLabel={groupState?.presetLabel}
          rule={rule}
          value={value}
        />
      </td>
      <td className="px-3 py-2 text-slate-100">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <MetadataRuleEditor
            disabled={isLockedByPreset}
            isOverridden={isOverridden}
            rule={rule}
            value={value}
            onOverrideChange={(nextIsOverridden) => (nextIsOverridden ? update(value) : reset())}
            onChange={(nextValue) => (nextValue === "source-default" ? reset() : update(nextValue))}
          />
          <button
            aria-label={`Reset ${rule.label}`}
            className="text-xs text-slate-400 underline underline-offset-2 disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50"
            disabled={!isOverridden || isLockedByPreset}
            onClick={reset}
            type="button"
          >
            Reset
          </button>
          {isLockedByPreset ? (
            <span className="text-xs text-slate-500">Determined by {groupState?.presetLabel ?? "the selected preset"}</span>
          ) : null}
        </div>
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-sm text-slate-400">{getMetadataRuleValueLabel(rule, defaultValue)}</td>
    </tr>
  );
}

export function MetadataAuditRow({ game, metadataResource, rule }: {
  readonly game: Game;
  readonly metadataResource: MetadataResource;
  readonly rule: MetadataRule;
}) {
  const value = getMetadataPropertyValue(metadataResource, rule.key, rule.value);
  return (
    <tr className="border-b border-slate-800 last:border-b-0">
      <td className="px-3 py-2 font-medium text-slate-200">
        <MetadataSettingLabel game={game} isLockedByPreset={false} isOverridden={false} rule={rule} value={value} />
      </td>
      <td className="px-3 py-2 text-slate-100">{getMetadataRuleValueLabel(rule, value)}</td>
      <td className="px-3 py-2 text-xs text-slate-400">Read-only audit context</td>
    </tr>
  );
}

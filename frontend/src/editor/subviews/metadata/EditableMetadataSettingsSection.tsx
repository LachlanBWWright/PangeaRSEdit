import type { Updater } from "use-immer";
import type { Game } from "@/data/globals/globals";
import type { TerrainData } from "@/python/structSpecs/LevelTypes";
import type { MetadataRule } from "./levelMetadataRules";
import { MetadataSettingRow } from "./MetadataRuleRows";
import {
  getMetadataGroupState,
  groupMetadataRules,
  type MetadataGroupState,
  type MetadataResource,
  type MetadataRuleSection,
} from "./metadataRuleSections";

interface EditableMetadataSettingsSectionProps {
  readonly game: Game;
  readonly identity: string;
  readonly metadataResource: MetadataResource;
  readonly editableRules: readonly MetadataRule[];
  readonly auditRuleCount: number;
  readonly setTerrainData: Updater<TerrainData>;
}

function GroupHeaderRow({ section, groupState }: {
  readonly section: MetadataRuleSection;
  readonly groupState: MetadataGroupState | undefined;
}) {
  if (!section.group) return null;
  return (
    <tr className="border-y border-slate-700 bg-slate-900/60">
      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-300" colSpan={3}>
        <div>{section.group.label}</div>
        {groupState ? (
          <div className="mt-0.5 normal-case tracking-normal text-slate-500">
            Preset: {groupState.presetLabel}. {groupState.isPresetSelected
              ? "The values below are determined by this preset."
              : "Individual values can be enabled and edited below."}
          </div>
        ) : null}
      </th>
    </tr>
  );
}

function EditableSettingsTable({ game, identity, metadataResource, editableRules, setTerrainData }: Omit<EditableMetadataSettingsSectionProps, "auditRuleCount">) {
  const sections = groupMetadataRules(editableRules);
  return (
    <div className="overflow-x-auto border-y border-slate-700">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-700 text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-3 py-2">Setting</th>
            <th className="px-3 py-2">Current value</th>
            <th className="px-3 py-2">Original default</th>
          </tr>
        </thead>
        {sections.map((section) => {
          const groupState = section.group
            ? getMetadataGroupState(editableRules, metadataResource, section.group)
            : undefined;
          return (
            <tbody key={section.key}>
              <GroupHeaderRow groupState={groupState} section={section} />
              {section.rules.map((runtimeRule) => (
                <MetadataSettingRow
                  game={game}
                  groupState={groupState}
                  identity={identity}
                  key={runtimeRule.key}
                  metadataResource={metadataResource}
                  rule={runtimeRule}
                  setTerrainData={setTerrainData}
                />
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}

export function EditableMetadataSettingsSection({ auditRuleCount, ...tableProps }: EditableMetadataSettingsSectionProps) {
  const hasRules = tableProps.editableRules.length > 0;
  return (
    <section className="order-1">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
        Editable runtime settings
      </h3>
      {hasRules ? (
        <>
          <p className="mb-2 text-xs text-slate-400">
            The last column shows the original game default for this level.
            Choose a different value only when this level should behave
            differently from the original game.
          </p>
          <EditableSettingsTable {...tableProps} />
        </>
      ) : (
        <p className="border-y border-slate-700 p-3 text-sm text-slate-400">This game has no concrete editable runtime settings registered yet.</p>
      )}
      <p className="mt-2 text-xs text-slate-400">
        {auditRuleCount} additional level-dependent branches are catalogued
        as immutable identity, safety, or transport context. They are
        intentionally read-only because changing them would corrupt level
        selection or file compatibility.
      </p>
    </section>
  );
}

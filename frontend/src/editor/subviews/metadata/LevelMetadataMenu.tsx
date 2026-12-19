import { useAtomValue } from "jotai";
import type { Updater } from "use-immer";
import { Globals } from "@/data/globals/globals";
import { LevelNumber } from "@/data/globals/levelNumber";
import { GAME_PORT_CONFIGS, getLevelIndex } from "@/editor/utils/gamePortConfig";
import type { TerrainData } from "@/python/structSpecs/LevelTypes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getDataTypeLabel, getLevelMetadataDetails } from "./levelMetadata";
import { getMetadataResource, getMetadataResourceMode } from "./metadataResource";
import { MetadataAuditRow, MetadataRow } from "./MetadataRuleRows";
import { EditableMetadataSettingsSection } from "./EditableMetadataSettingsSection";
import { MetadataResourceStatus } from "./MetadataResourceStatus";

interface Props {
  readonly terrainData: TerrainData;
  readonly setTerrainData: Updater<TerrainData>;
}

const sectionHeadingClassName = "mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400";
const definitionListClassName = "divide-y divide-slate-700 border-y border-slate-700 px-1";

export function LevelMetadataMenu({ terrainData, setTerrainData }: Props) {
  const globals = useAtomValue(Globals);
  const levelNumber = useAtomValue(LevelNumber);
  const config = GAME_PORT_CONFIGS[globals.GAME_TYPE];
  const levelInfo = levelNumber === undefined
    ? undefined
    : config.levels.find((level) => getLevelIndex(level) === levelNumber);
  const details = getLevelMetadataDetails(globals.GAME_TYPE, levelNumber, levelInfo);
  const metadataResource = getMetadataResource(terrainData, globals.GAME_TYPE);
  const editableRules = details.runtimeRules.filter((rule) => rule.editable);
  const auditRules = details.runtimeRules.filter((rule) => !rule.editable);

  return (
    <TooltipProvider>
      <div className="flex flex-col gap-4 p-3 text-slate-100">
        <div className="order-0">
          <h2 className="text-base font-semibold">Level Metadata</h2>
        </div>

        <section className="order-3">
          <h3 className={sectionHeadingClassName}>Identity</h3>
          <dl className={definitionListClassName}>
            <MetadataRow label="Game" value={globals.GAME_NAME} />
            <MetadataRow label={details.identityLabel} value={details.identityValue} />
            <MetadataRow label="Numeric slot" value={levelNumber === undefined ? "Unknown" : String(levelNumber)} />
            <MetadataRow label="Level family" value={details.family} />
          </dl>
        </section>

        <section className="order-4">
          <h3 className={sectionHeadingClassName}>Resources and systems</h3>
          <dl className={definitionListClassName}>
            <MetadataRow label="Data format" value={getDataTypeLabel(globals.DATA_TYPE)} />
            <MetadataRow label="Source resource" value={levelInfo?.terrainFile ?? "Selected level resource"} />
            <MetadataRow label="Terrain scale" value={`${String(globals.TILE_INGAME_SIZE)} world units`} />
            <MetadataRow label="Native systems" value={details.nativeSystems} />
            <MetadataRow label="Player start" value={details.startPolicy} />
          </dl>
        </section>

        <section className="order-5">
          <h3 className={sectionHeadingClassName}>Game-specific context</h3>
          <dl className={definitionListClassName}>
            {details.contextFields.map((field) => (
              <MetadataRow key={field.label} label={field.label} value={field.value} />
            ))}
          </dl>
        </section>

        <section className="order-6">
          <h3 className={sectionHeadingClassName}>Audited runtime behavior</h3>
          <ul className="list-disc space-y-1 border-y border-slate-700 px-7 py-3 text-sm text-slate-100">
            {details.specialRules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
          {auditRules.length > 0 ? (
            <div className="mt-3 overflow-x-auto border-y border-slate-700">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-700 text-xs uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Metadata item</th>
                    <th className="px-3 py-2">Resolved value</th>
                    <th className="px-3 py-2">Runtime treatment</th>
                  </tr>
                </thead>
                <tbody>
                  {auditRules.map((runtimeRule) => (
                    <MetadataAuditRow
                      game={globals.GAME_TYPE}
                      key={runtimeRule.key}
                      metadataResource={metadataResource}
                      rule={runtimeRule}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>

        <EditableMetadataSettingsSection
          auditRuleCount={auditRules.length}
          editableRules={editableRules}
          game={globals.GAME_TYPE}
          identity={details.identityValue}
          metadataResource={metadataResource}
          setTerrainData={setTerrainData}
        />

        <MetadataResourceStatus
          hasEditableRuntimeRules={editableRules.length > 0}
          hasLevelInfo={levelInfo !== undefined}
          hasMetaResource={Boolean(terrainData.Meta)}
          resourceMode={getMetadataResourceMode(globals.GAME_TYPE)}
        />
      </div>
    </TooltipProvider>
  );
}

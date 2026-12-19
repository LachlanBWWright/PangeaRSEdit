import { Info } from "lucide-react";
import { Game } from "@/data/globals/globals";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getGitHubPermalink } from "@/validation/gameRepositories";
import { getMetadataRuleValueLabel, type MetadataRule } from "./levelMetadataRules";

const metadataRepositoryKeys: Readonly<Record<Game, string>> = {
  [Game.OTTO_MATIC]: "ottomatic",
  [Game.BUGDOM]: "bugdom",
  [Game.BUGDOM_2]: "bugdom2",
  [Game.NANOSAUR]: "nanosaur",
  [Game.NANOSAUR_2]: "nanosaur2",
  [Game.CRO_MAG]: "cromag",
  [Game.BILLY_FRONTIER]: "billyfrontier",
  [Game.MIGHTY_MIKE]: "mightymike",
};

const emphasis = "font-semibold text-slate-200";

function RuleChoices({ rule }: { readonly rule: MetadataRule }) {
  if (rule.control.kind !== "select") return null;
  const { options, optionDescriptions } = rule.control;
  return (
    <div>
      <p className={emphasis}>Choices:</p>
      <ul className="list-disc space-y-1 pl-4">
        {options.map((option) => (
          <li key={option}>
            <span className="font-medium text-slate-200">{getMetadataRuleValueLabel(rule, option)}</span>
            {optionDescriptions?.[option] ? ` — ${optionDescriptions[option]}` : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RuleGameValues({ rule }: { readonly rule: MetadataRule }) {
  if (rule.control.kind !== "slider" || !rule.control.gameValues) return null;
  return (
    <p>
      <span className={emphasis}>Original game values: </span>
      {rule.control.gameValues.map((gameValue, index) => (
        <span key={gameValue.value}>
          {index > 0 ? "; " : ""}
          {gameValue.value} ({gameValue.label})
        </span>
      ))}
    </p>
  );
}

function RuleCitations({ game, rule }: { readonly game: Game; readonly rule: MetadataRule }) {
  if (rule.citations.length === 0) return null;
  const repositoryKey = metadataRepositoryKeys[game];
  return (
    <div>
      <span className={emphasis}>Code citations: </span>
      {rule.citations.map((citation) => {
        const href = getGitHubPermalink(repositoryKey, citation.file, citation.line);
        if (!href) return null;
        const lineLabel = citation.endLine ? `${citation.line}–${citation.endLine}` : String(citation.line);
        return (
          <a
            className="mr-2 text-cyan-300 underline underline-offset-2"
            href={href}
            key={`${citation.file}:${citation.line}`}
            rel="noreferrer"
            target="_blank"
          >
            {citation.file}:{lineLabel}
          </a>
        );
      })}
    </div>
  );
}

function describeRuleStatus(isLockedByPreset: boolean, isOverridden: boolean, presetLabel: string | undefined): string {
  if (isLockedByPreset) return `Determined by ${presetLabel ?? "the selected preset"}`;
  return isOverridden ? "Override active" : "Using original level behavior";
}

interface MetadataSettingLabelProps {
  readonly game: Game;
  readonly rule: MetadataRule;
  readonly value: string;
  readonly isOverridden: boolean;
  readonly isLockedByPreset: boolean;
  readonly presetLabel?: string;
}

export function MetadataSettingLabel({ game, rule, value, isOverridden, isLockedByPreset, presetLabel }: MetadataSettingLabelProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span>{rule.label}</span>
      <Tooltip>
        <TooltipTrigger asChild>
          <button aria-label={`Explain ${rule.label}`} className="text-slate-500 transition-colors hover:text-slate-200" type="button">
            <Info aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm space-y-2" side="right">
          <p>{rule.description}</p>
          <p>
            <span className={emphasis}>Status: </span>
            {describeRuleStatus(isLockedByPreset, isOverridden, presetLabel)}
          </p>
          <p>
            <span className={emphasis}>Current value: </span>
            {getMetadataRuleValueLabel(rule, value)}
          </p>
          <p>
            <span className={emphasis}>Default value: </span>
            {getMetadataRuleValueLabel(rule, rule.defaultValue ?? rule.value)}
          </p>
          <RuleChoices rule={rule} />
          <RuleGameValues rule={rule} />
          <RuleCitations game={game} rule={rule} />
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

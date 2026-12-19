import { getMetadataPropertyValue, type getMetadataResource } from "./metadataResource";
import { getMetadataRuleValueLabel, type MetadataRule, type MetadataRuleGroup } from "./levelMetadataRules";

export type MetadataResource = ReturnType<typeof getMetadataResource>;

export interface MetadataGroupState {
  readonly group: MetadataRuleGroup;
  readonly presetValue: string;
  readonly presetLabel: string;
  readonly isPresetSelected: boolean;
}

export interface MetadataRuleSection {
  readonly key: string;
  readonly group?: MetadataRuleGroup;
  readonly rules: readonly MetadataRule[];
}

/** Collects grouped rules into one section per group while keeping ungrouped rules in their original order. */
export function groupMetadataRules(rules: readonly MetadataRule[]): readonly MetadataRuleSection[] {
  const sections: MetadataRuleSection[] = [];
  rules.forEach((rule) => {
    if (!rule.group) {
      sections.push({ key: rule.key, rules: [rule] });
      return;
    }
    const existingIndex = sections.findIndex((section) => section.key === rule.group?.id);
    const existing = sections[existingIndex];
    if (!existing) {
      sections.push({ key: rule.group.id, group: rule.group, rules: [rule] });
      return;
    }
    sections[existingIndex] = { ...existing, rules: [...existing.rules, rule] };
  });
  return sections;
}

export function getMetadataGroupState(
  rules: readonly MetadataRule[],
  metadataResource: MetadataResource,
  group: MetadataRuleGroup,
): MetadataGroupState | undefined {
  const presetRule = rules.find((rule) => rule.key === group.presetKey);
  if (!presetRule) return undefined;
  const presetValue = getMetadataPropertyValue(metadataResource, presetRule.key, presetRule.defaultValue ?? presetRule.value);
  return {
    group,
    presetValue,
    presetLabel: getMetadataRuleValueLabel(presetRule, presetValue),
    isPresetSelected: presetValue !== "custom",
  };
}

export function getDeterminedValue(
  rule: MetadataRule,
  metadataResource: MetadataResource,
  groupState: MetadataGroupState | undefined,
): string {
  if (groupState?.isPresetSelected) {
    return groupState.group.determinedValues[groupState.presetValue]?.[rule.key] ?? rule.defaultValue ?? rule.value;
  }
  return getMetadataPropertyValue(metadataResource, rule.key, rule.defaultValue ?? rule.value);
}

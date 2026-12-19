import { useId, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export interface SelectOption<T> {
  readonly value: T;
  readonly label: string;
}

interface LabelledSelectProps<T> {
  readonly label: string;
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly onChange: (value: T) => void;
}

/**
 * Label + Radix select pair for a two-column form grid. Options are matched back by their
 * string key so callers receive the typed enum value instead of parsing strings.
 */
export function LabelledSelect<T extends string | number>({ label, value, options, onChange }: LabelledSelectProps<T>) {
  const id = useId();
  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={String(value)}
        onValueChange={(key) => {
          const option = options.find((candidate) => String(candidate.value) === key);
          if (option) onChange(option.value);
        }}
      >
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={String(option.value)} value={String(option.value)}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

export function LabelledNumberInput({ label, ...inputProps }: { readonly label: string } & Omit<ComponentProps<typeof Input>, "id" | "type">) {
  const id = useId();
  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" {...inputProps} />
    </>
  );
}

interface LabelledSwitchProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function LabelledSwitch({ label, checked, onCheckedChange, disabled, className }: LabelledSwitchProps) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/** Integer brush inputs stay uncontrolled so a user can clear the field while typing. */
export function parseBrushInteger(value: string): number {
  return Number.parseInt(value, 10) || 0;
}

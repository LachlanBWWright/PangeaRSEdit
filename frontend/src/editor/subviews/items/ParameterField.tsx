import { useState, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ParamDescription } from "@/data/items/itemParams";
import { getIntegerParameterBounds, isItemParameterValueAllowed } from "@/data/items/itemParameterValues";
import { getParamLabel } from "./itemMenuState";

interface ParameterFieldProps {
  paramIndex: number;
  param: ParamDescription | undefined;
  value: number;
  onValueChange: (value: number) => void;
}

function IntegerParameter({
  label, value, onValueChange, param,
}: {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  param: Extract<ParamDescription, { type: "Integer" }>;
}) {
  const { min, max } = getIntegerParameterBounds(param);
  const [draft, setDraft] = useState<string>();
  const [rejected, setRejected] = useState(false);
  const existingValueInvalid = !isItemParameterValueAllowed(param, value);

  function commit(raw: string) {
    const parsed = raw.trim() === "" ? NaN : Number(raw);
    const valid = isItemParameterValueAllowed(param, parsed);
    if (valid && parsed !== value) onValueChange(parsed);
    setDraft(undefined);
    setRejected(!valid);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commit(event.currentTarget.value);
    } else if (event.key === "Escape") {
      setDraft(undefined);
      setRejected(false);
    }
  }

  return (
    <div className="space-y-1">
      <Input
        type="number"
        aria-label={label}
        aria-invalid={rejected || existingValueInvalid}
        min={min}
        max={max}
        step={1}
        className="h-7 text-xs"
        value={draft ?? value.toString()}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          setRejected(false);
        }}
        onBlur={(event) => {
          if (draft !== undefined) commit(event.currentTarget.value);
        }}
        onKeyDown={handleKey}
      />
      {(rejected || existingValueInvalid) && (
        <p role="status" className="text-xs text-amber-300">
          Enter a whole number from {min} to {max}.
        </p>
      )}
    </div>
  );
}

function parameterOptions(param: Extract<ParamDescription, { type: "TypeSelector" | "Rotation" }>) {
  if (param.type === "TypeSelector") {
    return Object.entries(param.options).map(([value, label]) => ({ value: Number(value), label }));
  }
  return Array.from({ length: param.divisions }, (_, value) => ({
    value,
    label: `${Number(((value * 360) / param.divisions).toFixed(2))}°`,
  }));
}

export function ParameterField({ paramIndex, param, value, onValueChange }: ParameterFieldProps) {
  const label = getParamLabel(paramIndex, param);
  if (!param || param === "Unused" || param === "Unknown") {
    const status = param === "Unused" ? "Unused" : "Meaning unverified";
    return (
      <output aria-label={label} className="text-xs text-muted-foreground">
        {status}{value !== 0 && ` · Stored value ${value}`}
      </output>
    );
  }
  if (param.type === "Integer") {
    return <IntegerParameter label={label} value={value} onValueChange={onValueChange} param={param} />;
  }
  if (param.type === "Bit Flags") {
    return (
      <div className="flex flex-wrap gap-2">
        {param.flags.map((flag) => {
          const mask = 1 << flag.index;
          return (
            <label key={flag.index} className="inline-flex items-center gap-1">
              <Checkbox
                checked={(value & mask) !== 0}
                disabled={flag.canEnable === false && (value & mask) === 0}
                onCheckedChange={(checked) => {
                  const next = checked === true ? value | mask : value & ~mask;
                  if (isItemParameterValueAllowed(param, next, value)) onValueChange(next);
                }}
              />
              <span>{flag.description}</span>
            </label>
          );
        })}
      </div>
    );
  }

  const options = parameterOptions(param);
  const known = isItemParameterValueAllowed(param, value);
  return (
    <Select value={String(value)} onValueChange={(raw) => {
      const next = Number(raw);
      if (isItemParameterValueAllowed(param, next)) onValueChange(next);
    }}>
      <SelectTrigger aria-label={label} className="h-7 text-xs">
        <SelectValue placeholder="Select a value" />
      </SelectTrigger>
      <SelectContent>
        {!known && <SelectItem value={String(value)} disabled>Stored value ({value})</SelectItem>}
        {options.map((option) => (
          <SelectItem key={option.value} value={String(option.value)}>{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

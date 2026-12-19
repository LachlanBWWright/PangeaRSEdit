import { useId, type ReactNode } from "react";
import { Input } from "@/components/ui/input";

export type MapAxis = "x" | "z";

interface PointCoordinateFieldsProps {
  readonly legend: ReactNode;
  /** Prefix for the accessible input names, e.g. "Hotspot" gives "Hotspot X". */
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly onChange: (axis: MapAxis, value: number) => void;
  readonly children?: ReactNode;
}

function CoordinateInput({ axis, name, value, onChange }: {
  readonly axis: MapAxis;
  readonly name: string;
  readonly value: number;
  readonly onChange: (axis: MapAxis, value: number) => void;
}) {
  const id = useId();
  const axisLabel = axis.toUpperCase();
  return (
    <>
      <label htmlFor={id} className="text-sm font-medium">{axisLabel}</label>
      <Input
        id={id}
        type="number"
        aria-label={`${name} ${axisLabel}`}
        value={value}
        onChange={(event) => {
          const next = Number.parseInt(event.target.value, 10);
          if (!Number.isNaN(next)) onChange(axis, next);
        }}
      />
    </>
  );
}

/** Labelled X/Z world-coordinate inputs shared by every point-based map object. */
export function PointCoordinateFields({ legend, name, x, z, onChange, children }: PointCoordinateFieldsProps) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <CoordinateInput axis="x" name={name} value={x} onChange={onChange} />
        <CoordinateInput axis="z" name={name} value={z} onChange={onChange} />
      </div>
      {children}
    </fieldset>
  );
}

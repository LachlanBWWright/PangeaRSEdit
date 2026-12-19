import { useMemo } from "react";
import { useAtomValue } from "jotai";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globals } from "@/data/globals/globals";
import { getWaterBodyTypeName } from "@/data/water/getWaterBodyTypeName";
import { LiquidThumbnail } from "./LiquidThumbnail";
import { getWaterBodyValues } from "./waterMenuState";

function WaterTypeLabel({ liquidType }: { liquidType: number }) {
  const globals = useAtomValue(Globals);
  return (
    <span className="flex items-center gap-2">
      <LiquidThumbnail globals={globals} liquidType={liquidType} />
      {getWaterBodyTypeName(globals, liquidType)}
    </span>
  );
}

export function WaterTypeSelect({ value, onChange }: { value: number; onChange: (liquidType: number) => void }) {
  const globals = useAtomValue(Globals);
  const waterTypes = useMemo(() => getWaterBodyValues(globals), [globals]);
  return (
    <Select value={String(value)} onValueChange={(next) => onChange(Number.parseInt(next, 10))}>
      <SelectTrigger aria-label="Water type">
        <SelectValue>
          <WaterTypeLabel liquidType={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {waterTypes.map((key) => (
          <SelectItem key={key} className="text-white" value={String(key)}>
            <WaterTypeLabel liquidType={key} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import { useMemo, type SyntheticEvent } from "react";
import { useAtomValue } from "jotai";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Globals } from "@/data/globals/globals";
import { getFenceName } from "@/data/fences/getFenceNames";
import { getFenceTypes } from "@/data/fences/getFenceTypes";
import { getFenceImagePath } from "@/data/fences/getFenceImagePath";
import { useFenceImageSource } from "@/data/fences/useFenceImageSource";

function hideBrokenImage(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.style.display = "none";
}

function FenceThumbnail({ src }: { src: string }) {
  const resolvedSrc = useFenceImageSource(src);
  if (!resolvedSrc) return null;
  return <img src={resolvedSrc} alt="" className="h-4 w-6 shrink-0 rounded-sm object-cover" onError={hideBrokenImage} />;
}

function FenceTypeLabel({ fenceType }: { fenceType: number }) {
  const globals = useAtomValue(Globals);
  const imagePath = getFenceImagePath(globals, fenceType);
  return (
    <span className="flex items-center gap-2">
      {imagePath && <FenceThumbnail src={imagePath} />}
      {getFenceName(globals, fenceType)}
    </span>
  );
}

export function FenceTypeSelect({ value, onChange }: { value: number; onChange: (fenceType: number) => void }) {
  const globals = useAtomValue(Globals);
  const fenceTypes = useMemo(() => {
    const result = getFenceTypes(globals);
    return result.isOk() ? result.value.map((key) => Number.parseInt(key, 10)).filter((key) => !Number.isNaN(key)) : [];
  }, [globals]);

  return (
    <Select value={String(value)} onValueChange={(next) => onChange(Number.parseInt(next, 10))}>
      <SelectTrigger aria-label="Fence type">
        <SelectValue>
          <FenceTypeLabel fenceType={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {fenceTypes.map((key) => (
          <SelectItem key={key} className="text-white" value={String(key)}>
            <FenceTypeLabel fenceType={key} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FencePreview({ fenceType }: { fenceType: number }) {
  const globals = useAtomValue(Globals);
  const imageSrc = useFenceImageSource(getFenceImagePath(globals, fenceType));
  if (!imageSrc) return null;
  return (
    <img
      src={imageSrc}
      alt={getFenceName(globals, fenceType)}
      className="max-h-full max-w-full object-contain"
      onError={hideBrokenImage}
    />
  );
}

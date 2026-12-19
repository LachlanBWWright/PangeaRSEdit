import { Button } from "@/components/ui/button";
import { SnappingToggle } from "./SnappingToggle";

interface ShapeObjectHeaderProps {
  readonly title: string;
  readonly deleteLabel: string;
  readonly onDelete: () => void;
}

/** Title, snapping and delete share one row so the point editor below fits the fixed-height inspector. */
export function ShapeObjectHeader({ title, deleteLabel, onDelete }: ShapeObjectHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h3 className="mr-auto min-w-0 font-medium">{title}</h3>
      <SnappingToggle />
      <Button size="sm" variant="destructive" onClick={onDelete}>
        {deleteLabel}
      </Button>
    </div>
  );
}

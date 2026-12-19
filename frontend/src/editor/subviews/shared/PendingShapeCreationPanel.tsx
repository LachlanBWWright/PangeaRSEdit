import { useAtom, useAtomValue } from "jotai";
import { Button } from "@/components/ui/button";
import { Globals } from "@/data/globals/globals";
import { PendingCreation, type CreationKind, type CreationPoint } from "@/data/creation/pendingCreationAtom";
import { canFinalizeCreation, popCreationPoint } from "@/editor/creation/pendingCreationState";

interface PendingShapeCreationPanelProps {
  readonly kind: CreationKind;
  /** Lower-case noun used in the instructions and buttons, e.g. "water body". */
  readonly noun: string;
  readonly note?: string;
  readonly onFinalize: (points: CreationPoint[]) => void;
}

function capitalise(text: string): string {
  return text.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Click-to-place workflow shared by fences, water bodies and splines. */
export function PendingShapeCreationPanel({ kind, noun, note, onFinalize }: PendingShapeCreationPanelProps) {
  const globals = useAtomValue(Globals);
  const [pendingCreation, setPendingCreation] = useAtom(PendingCreation);
  const points = pendingCreation?.kind === kind ? pendingCreation.points : [];

  return (
    <div className="flex h-full min-h-full w-full flex-col gap-3 p-4">
      <p className="text-sm text-gray-200">Click on the canvas to place {noun} points.</p>
      <p className="text-sm text-gray-300" aria-live="polite">Points: {points.length}</p>
      {note ? <p className="text-xs text-gray-400">{note}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!canFinalizeCreation(kind, points, globals)}
          onClick={() => {
            onFinalize(points);
            setPendingCreation(null);
          }}
        >
          Finalize New {capitalise(noun)}
        </Button>
        <Button
          variant="secondary"
          disabled={points.length === 0}
          onClick={() => setPendingCreation({ kind, points: popCreationPoint(points) })}
        >
          Undo Last Point
        </Button>
        <Button variant="destructive" onClick={() => setPendingCreation(null)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

import { useAtom } from "jotai";
import { Updater } from "use-immer";
import { FenceData } from "@/python/structSpecs/LevelTypes";
import { Button } from "@/components/ui/button";
import { SelectedFenceNub } from "@/data/fences/fenceAtoms";
import { MapSelection } from "../shared/MapSelection";
import { PointCoordinateFields } from "../shared/PointCoordinateFields";
import { describePathPoint } from "../shared/mapEntryLabels";
import { appendFenceNub, FENCE_NUB_KEY_BASE, MIN_FENCE_NUBS, removeFenceNub, setFenceNubCoordinate } from "./fenceMenuState";

interface FencePointEditorProps {
  readonly fenceData: FenceData;
  readonly setFenceData: Updater<FenceData>;
  readonly selectedFence: number;
}

export function FencePointEditor({ fenceData, setFenceData, selectedFence }: FencePointEditorProps) {
  const [selectedFenceNub, setSelectedFenceNub] = useAtom(SelectedFenceNub);
  const nubs = fenceData.FnNb[FENCE_NUB_KEY_BASE + selectedFence]?.obj ?? [];
  const selectedNub = selectedFenceNub === null ? undefined : nubs[selectedFenceNub];

  return (
    <>
      {nubs.length > 0 && (
        <MapSelection
          label="Fence point"
          selected={selectedFenceNub ?? undefined}
          onSelect={(index) => setSelectedFenceNub(index ?? null)}
          entries={nubs.map((_, index) => ({ index, label: describePathPoint(index) }))}
          preserveOrder
        />
      )}
      {selectedNub && selectedFenceNub !== null && (
        <PointCoordinateFields
          legend={`${describePathPoint(selectedFenceNub)} position`}
          name="Fence point"
          x={selectedNub[0]}
          z={selectedNub[1]}
          onChange={(axis, value) => setFenceData((draft) => setFenceNubCoordinate(draft, selectedFence, selectedFenceNub, axis, value))}
        />
      )}
      <div className="flex w-full gap-2">
        <Button className="flex-1" onClick={() => setFenceData((draft) => appendFenceNub(draft, selectedFence))}>
          Add Point
        </Button>
        <Button
          className="flex-1"
          variant="destructive"
          disabled={selectedFenceNub === null || nubs.length <= MIN_FENCE_NUBS}
          onClick={() => {
            if (selectedFenceNub === null) return;
            setFenceData((draft) => removeFenceNub(draft, selectedFence, selectedFenceNub));
            setSelectedFenceNub(null);
          }}
        >
          Remove Point
        </Button>
      </div>
    </>
  );
}

import { Button } from "@/components/ui/button";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Updater } from "use-immer";
import { SplineData } from "@/python/structSpecs/LevelTypes";
import { SelectedSpline, SelectedSplineItem, SelectedSplineNub } from "../../../data/splines/splineAtoms";
import { SPLINE_KEY_BASE } from "./splineUtils";
import { removeSplineAtIndex } from "@/editor/subviews/splines/editSplineMenuState";
import { MapSelection } from "../shared/MapSelection";
import { PointCoordinateFields } from "../shared/PointCoordinateFields";
import { describePathPoint } from "../shared/mapEntryLabels";
import { initSplineItem } from "./editSplineItemMenuState";
import { Globals } from "@/data/globals/globals";
import { LevelNumber } from "@/data/globals/levelNumber";
import {
  insertSplineEndNub,
  MIN_SPLINE_NUBS_FOR_POINT_REMOVAL,
  removeSplineEndNub,
  removeSplineNub,
  setSplineNubCoordinate,
  type SplineEnd,
} from "./splineNubEditing";

const END_ACTIONS: readonly { end: SplineEnd; add: string; remove: string }[] = [
  { end: "front", add: "Add Front Point", remove: "Remove Front Point" },
  { end: "back", add: "Add Back Point", remove: "Remove Back Point" },
];

function SplinePointEditor({ splineData, setSplineData, selectedSpline }: {
  splineData: SplineData;
  setSplineData: Updater<SplineData>;
  selectedSpline: number;
}) {
  const [selectedSplineNub, setSelectedSplineNub] = useAtom(SelectedSplineNub);
  const nubs = splineData.SpNb[SPLINE_KEY_BASE + selectedSpline]?.obj ?? [];
  const selectedNub = selectedSplineNub === null ? undefined : nubs[selectedSplineNub];
  if (nubs.length === 0) return null;

  // With a point selected this menu scrolls regardless, so the point controls are spaced for legibility rather than packed.
  return (
    <div className="flex flex-col gap-3 pb-2">
      <MapSelection
        label="Spline point"
        selected={selectedSplineNub ?? undefined}
        onSelect={(index) => setSelectedSplineNub(index ?? null)}
        entries={nubs.map((_, index) => ({ index, label: describePathPoint(index) }))}
        preserveOrder
      />
      {selectedNub && selectedSplineNub !== null && (
        <PointCoordinateFields
          legend={`${describePathPoint(selectedSplineNub)} position`}
          name="Spline point"
          x={selectedNub.x}
          z={selectedNub.z}
          onChange={(axis, value) => setSplineData((draft) => setSplineNubCoordinate(draft, selectedSpline, selectedSplineNub, axis, value))}
        >
          <Button
            size="sm"
            variant="destructive"
            className="self-start"
            disabled={nubs.length < MIN_SPLINE_NUBS_FOR_POINT_REMOVAL}
            onClick={() => {
              setSplineData((draft) => removeSplineNub(draft, selectedSpline, selectedSplineNub));
              setSelectedSplineNub(null);
            }}
          >
            Remove Point
          </Button>
        </PointCoordinateFields>
      )}
    </div>
  );
}

export function EditSplineMenu({
  splineData,
  setSplineData,
}: {
  splineData: SplineData;
  setSplineData: Updater<SplineData>;
}) {
  const [selectedSpline, setSelectedSpline] = useAtom(SelectedSpline);
  const setSelectedSplineItem = useSetAtom(SelectedSplineItem);
  const setSelectedSplineNub = useSetAtom(SelectedSplineNub);
  const globals = useAtomValue(Globals);
  const levelNum = useAtomValue(LevelNumber);
  if (selectedSpline === undefined) return null;

  const deleteSpline = () => {
    setSplineData((draft) => removeSplineAtIndex(draft, selectedSpline));
    setSelectedSpline(undefined);
    setSelectedSplineItem(undefined);
    setSelectedSplineNub(null);
  };

  return (
    <>
      <SplinePointEditor splineData={splineData} setSplineData={setSplineData} selectedSpline={selectedSpline} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {END_ACTIONS.map(({ end, add }) => (
          <Button key={add} onClick={() => setSplineData((draft) => insertSplineEndNub(draft, selectedSpline, end))}>
            {add}
          </Button>
        ))}
        <Button variant="destructive" onClick={deleteSpline}>Delete Spline</Button>
        {END_ACTIONS.map(({ end, remove }) => (
          <Button key={remove} variant="destructive" onClick={() => setSplineData((draft) => removeSplineEndNub(draft, selectedSpline, end))}>
            {remove}
          </Button>
        ))}
        <Button
          onClick={() => {
            setSplineData((draft) => {
              const index = initSplineItem(draft, selectedSpline, globals, levelNum);
              if (index !== null) setSelectedSplineItem(index);
            });
          }}
        >
          Add Spline Item
        </Button>
      </div>
    </>
  );
}

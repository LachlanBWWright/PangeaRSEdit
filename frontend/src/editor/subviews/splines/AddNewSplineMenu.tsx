import { useAtomValue, useSetAtom } from "jotai";
import { Updater } from "use-immer";
import { SplineData } from "@/python/structSpecs/LevelTypes";
import { SelectedSpline } from "../../../data/splines/splineAtoms";
import { EmptyDataPrompt } from "../EmptyDataPrompts";
import { PendingCreation } from "@/data/creation/pendingCreationAtom";
import { finalizeSplineFromPoints } from "@/editor/creation/pendingCreationState";
import { Globals } from "@/data/globals/globals";
import { PendingShapeCreationPanel } from "../shared/PendingShapeCreationPanel";

export function AddNewSplineMenu({
  setSplineData,
  hasSplines,
}: {
  setSplineData: Updater<SplineData>;
  hasSplines: boolean;
}) {
  const setSelectedSpline = useSetAtom(SelectedSpline);
  const globals = useAtomValue(Globals);
  const pendingCreation = useAtomValue(PendingCreation);
  const setPendingCreation = useSetAtom(PendingCreation);

  if (pendingCreation?.kind === "spline") {
    return (
      <PendingShapeCreationPanel
        kind="spline"
        noun="spline"
        onFinalize={(points) => {
          setSplineData((splineData) => {
            setSelectedSpline(finalizeSplineFromPoints(splineData, points, globals));
          });
        }}
      />
    );
  }

  return (
    <EmptyDataPrompt
      title={hasSplines ? "No Spline Selected" : "No Splines"}
      description={
        hasSplines
          ? "Select a spline on the canvas or add another one."
          : "This level doesn't have any splines yet. Add your first spline to get started."
      }
      buttonText={hasSplines ? "Add New Spline" : "Add First Spline"}
      onInitialize={() => setPendingCreation({ kind: "spline", points: [] })}
      fillHeight
    />
  );
}

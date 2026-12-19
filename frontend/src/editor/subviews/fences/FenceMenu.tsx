import { Updater } from "use-immer";
import { FenceData } from "@/python/structSpecs/LevelTypes";
import { SelectedFence, SelectedFenceNub } from "../../../data/fences/fenceAtoms";
import { memo } from "react";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Globals } from "@/data/globals/globals";
import { PendingCreation } from "@/data/creation/pendingCreationAtom";
import { getFenceName } from "@/data/fences/getFenceNames";
import { getFenceImagePath } from "@/data/fences/getFenceImagePath";
import { EmptyDataPrompt } from "../EmptyDataPrompts";
import { ShapeObjectHeader } from "../shared/ShapeObjectHeader";
import { MapSelection } from "../shared/MapSelection";
import { PendingShapeCreationPanel } from "../shared/PendingShapeCreationPanel";
import { finalizeFenceFromPoints } from "@/editor/creation/pendingCreationState";
import { getFenceSelectionEntries, removeFenceAtIndex, setFenceType } from "./fenceMenuState";
import { FencePreview, FenceTypeSelect } from "./FenceTypeSelect";
import { FencePointEditor } from "./FencePointEditor";

export const FenceMenu = memo(function FenceMenu({
  fenceData,
  setFenceData,
}: {
  fenceData: FenceData;
  setFenceData: Updater<FenceData>;
}) {
  const globals = useAtomValue(Globals);
  const [selectedFence, setSelectedFence] = useAtom(SelectedFence);
  const setSelectedFenceNub = useSetAtom(SelectedFenceNub);
  const [pendingCreation, setPendingCreation] = useAtom(PendingCreation);

  const selectFence = (index: number | undefined) => {
    setSelectedFence(index);
    setSelectedFenceNub(null);
  };
  const entries = getFenceSelectionEntries(fenceData, globals);
  const hasFences = entries.length > 0;
  const fenceSelection = hasFences && (
    <MapSelection label="Placed fence" selected={selectedFence} onSelect={selectFence} entries={entries} />
  );
  const fence = selectedFence === undefined ? undefined : fenceData.Fenc?.[1000]?.obj?.[selectedFence];

  if (pendingCreation?.kind === "fence" && fence === undefined) {
    return (
      <PendingShapeCreationPanel
        kind="fence"
        noun="fence"
        onFinalize={(points) => setFenceData((draft) => selectFence(finalizeFenceFromPoints(draft, points)))}
      />
    );
  }

  if (fence === undefined || selectedFence === undefined) {
    return (
      <div className="flex min-h-full flex-col gap-2 px-3">
        {fenceSelection}
        <EmptyDataPrompt
          title={hasFences ? "No Fence Selected" : "No Fences"}
          description={
            hasFences
              ? "Select a placed fence or add another one."
              : "This level doesn't have any fences yet. Add your first fence to get started."
          }
          buttonText={hasFences ? "Add New Fence" : "Add First Fence"}
          onInitialize={() => setPendingCreation({ kind: "fence", points: [] })}
          fillHeight
        />
      </div>
    );
  }

  const hasPreview = Boolean(getFenceImagePath(globals, fence.fenceType));

  return (
    <div className="flex min-h-full flex-col gap-2 px-3">
      {fenceSelection}
      <div
        className={
          hasPreview
            ? "grid min-h-0 min-w-0 flex-1 gap-2 md:grid-cols-[minmax(0,1fr)_12rem]"
            : "flex min-h-0 min-w-0 flex-1 flex-col gap-2"
        }
      >
        <div className="flex min-h-0 min-w-0 flex-col gap-2">
          <ShapeObjectHeader
            title={`${getFenceName(globals, fence.fenceType)} (${fence.numNubs} points)`}
            deleteLabel="Delete Fence"
            onDelete={() => {
              setFenceData((draft) => removeFenceAtIndex(draft, selectedFence));
              selectFence(undefined);
            }}
          />
          <FenceTypeSelect
            value={fence.fenceType}
            onChange={(fenceType) => setFenceData((draft) => setFenceType(draft, selectedFence, fenceType))}
          />
          <FencePointEditor fenceData={fenceData} setFenceData={setFenceData} selectedFence={selectedFence} />
        </div>

        {/* The preview is a sibling of the controls so it fills the menu height. */}
        {hasPreview && (
          <div className="flex min-h-0 min-w-0 items-center justify-center overflow-hidden">
            <FencePreview fenceType={fence.fenceType} />
          </div>
        )}
      </div>
    </div>
  );
});

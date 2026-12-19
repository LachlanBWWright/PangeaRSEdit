import { Updater } from "use-immer";
import { LiquidData } from "@/python/structSpecs/LevelTypes";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { memo } from "react";
import { SelectedWaterBody, SelectedWaterNub } from "../../../data/water/waterAtoms";
import { PendingCreation } from "@/data/creation/pendingCreationAtom";
import { getWaterBodyTypeName } from "@/data/water/getWaterBodyTypeName";
import { Globals } from "../../../data/globals/globals";
import { EmptyDataPrompt } from "../EmptyDataPrompts";
import { ShapeObjectHeader } from "../shared/ShapeObjectHeader";
import { MapSelection } from "../shared/MapSelection";
import { PendingShapeCreationPanel } from "../shared/PendingShapeCreationPanel";
import { finalizeWaterFromPoints } from "@/editor/creation/pendingCreationState";
import { deleteWaterBody, getSelectedWaterBody, getWaterSelectionEntries, updateWaterBodyType } from "./waterMenuState";
import { LiquidPreview } from "./LiquidThumbnail";
import { WaterTypeSelect } from "./WaterTypeSelect";
import { WaterBodyDetails } from "./WaterBodyDetails";

export const WaterMenu = memo(function WaterMenu({
  liquidData,
  setLiquidData,
}: {
  liquidData: LiquidData;
  setLiquidData: Updater<LiquidData>;
}) {
  const [selectedWaterBody, setSelectedWaterBody] = useAtom(SelectedWaterBody);
  const setSelectedWaterNub = useSetAtom(SelectedWaterNub);
  const [pendingCreation, setPendingCreation] = useAtom(PendingCreation);
  const globals = useAtomValue(Globals);

  if (liquidData.Liqd === undefined) return null;

  const selectWaterBody = (index: number | null) => {
    setSelectedWaterBody(index);
    setSelectedWaterNub(null);
  };
  const body = getSelectedWaterBody(liquidData, selectedWaterBody);
  const entries = getWaterSelectionEntries(liquidData, globals);
  const hasWaterBodies = entries.length > 0;
  const waterSelection = hasWaterBodies && (
    <MapSelection
      label="Placed water body"
      selected={selectedWaterBody ?? undefined}
      onSelect={(index) => selectWaterBody(index ?? null)}
      entries={entries}
    />
  );

  if (pendingCreation?.kind === "water" && body === null) {
    return (
      <PendingShapeCreationPanel
        kind="water"
        noun="water body"
        note="Hotspot is auto-centered from your placed points when finalized."
        onFinalize={(points) => setLiquidData((draft) => selectWaterBody(finalizeWaterFromPoints(draft, points, globals)))}
      />
    );
  }

  if (body === null || selectedWaterBody === null) {
    return (
      <div className="flex min-h-full flex-col gap-2 px-3">
        {waterSelection}
        <EmptyDataPrompt
          title={hasWaterBodies ? "No Water Body Selected" : "No Water Bodies"}
          description={
            hasWaterBodies
              ? "Select a water body on the canvas or add another one."
              : "This level doesn't have any water bodies yet. Add your first water body to get started."
          }
          buttonText={hasWaterBodies ? "Add New Water Body" : "Add First Water Body"}
          onInitialize={() => setPendingCreation({ kind: "water", points: [] })}
          fillHeight
        />
      </div>
    );
  }

  const typeName = getWaterBodyTypeName(globals, body.type);

  return (
    <div className="flex min-h-full flex-col gap-2 px-3">
      {waterSelection}
      <div className="grid min-h-0 min-w-0 flex-1 gap-2 md:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="flex min-h-0 min-w-0 flex-col gap-2">
          <ShapeObjectHeader
            title={`${typeName} (${body.numNubs} points)`}
            deleteLabel="Delete Water Body"
            onDelete={() => {
              setLiquidData((draft) => deleteWaterBody(draft, selectedWaterBody));
              selectWaterBody(null);
            }}
          />
          <WaterTypeSelect
            value={body.type}
            onChange={(liquidType) => setLiquidData((draft) => updateWaterBodyType(draft, selectedWaterBody, liquidType))}
          />
          <WaterBodyDetails liquidData={liquidData} setLiquidData={setLiquidData} body={body} bodyIndex={selectedWaterBody} />
        </div>
        <div className="hidden min-h-0 min-w-0 items-center justify-center overflow-hidden md:flex">
          <LiquidPreview alt={typeName} globals={globals} liquidType={body.type} />
        </div>
      </div>
    </div>
  );
});

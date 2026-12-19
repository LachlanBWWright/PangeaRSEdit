import { Updater } from "use-immer";
import { SplineData, HeaderData } from "@/python/structSpecs/LevelTypes";
import { useAtom } from "jotai";
import { memo } from "react";
import { SelectedSpline } from "../../../data/splines/splineAtoms";
import { SPLINE_KEY_BASE } from "./splineUtils";
import { AddNewSplineMenu, EditSplineItemMenu, EditSplineMenu } from "./SplineSubmenus";
import { MapSelection } from "../shared/MapSelection";
import { SplineItemPicker } from "./SplineItemPicker";
import { getSplineSelectionEntries } from "./splineLabels";

export const SplineMenu = memo(function SplineMenu({
  splineData,
  setSplineData,
}: {
  splineData: SplineData;
  setSplineData: Updater<SplineData>;
  headerData?: HeaderData;
  setHeaderData?: Updater<HeaderData>;
}) {
  const [selectedSpline, setSelectedSpline] = useAtom(SelectedSpline);
  const entries = getSplineSelectionEntries(splineData);
  const hasSplines = entries.length > 0;
  const splineSelection = hasSplines && (
    <MapSelection label="Placed spline" selected={selectedSpline} onSelect={setSelectedSpline} entries={entries} />
  );

  const splineItemData = selectedSpline === undefined
    ? null
    : splineData.SpIt?.[SPLINE_KEY_BASE + selectedSpline]?.obj ?? null;

  if (selectedSpline === undefined || splineItemData === null) {
    return (
      <div className="flex min-h-full min-w-0 flex-col gap-4 p-2">
        {splineSelection}
        <AddNewSplineMenu setSplineData={setSplineData} hasSplines={hasSplines} />
      </div>
    );
  }

  return (
    <div className="flex min-h-full min-w-0 flex-col gap-4 p-2">
      {splineSelection}
      <section className="min-w-0">
        <EditSplineMenu splineData={splineData} setSplineData={setSplineData} />
      </section>

      <section className="min-w-0 border-t border-gray-700 pt-4">
        <EditSplineItemMenu
          splineItemData={splineItemData}
          setSplineData={setSplineData}
          selectedSplineItemControl={
            <SplineItemPicker selectedSpline={selectedSpline} splineItems={splineItemData} setSplineData={setSplineData} />
          }
        />
      </section>
    </div>
  );
});

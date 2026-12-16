import { err, ok, type Result } from "neverthrow";
import type { z } from "zod";
import type { levelAuthoring } from "@pangea/desktop-contracts";
import { compileScriptWorkspace } from "@/editor/subviews/scripts/scriptWorkspaceState";
import { deleteObjectDefinition, getObjectUsage } from "@/editor/subviews/scripts/scriptObjectActions";
import type { LevelProjectInput } from "./projectBuild";

type GeometryKind = z.output<typeof levelAuthoring.list_level_geometry>["kind"];
type EditResult = Result<LevelProjectInput, string>;

export function listLevelGeometry(input: LevelProjectInput, kind: GeometryKind, offset: number, count: number) {
  const items = geometryItems(input, kind);
  return { offset, total: items.length, items: items.slice(offset, offset + count) };
}

export function removeLevelGeometry(input: LevelProjectInput, kind: GeometryKind, index: number): EditResult {
  if (index >= geometryItems(input, kind).length) return err("Geometry index is out of bounds.");
  if (kind === "fence") return removeFence(input, index);
  if (kind === "spline") return removeSpline(input, index);
  return removeWater(input, index);
}

export function deleteCustomObjectDefinition(input: LevelProjectInput, objectId: string): EditResult {
  if (!input.workspace.customObjects.some((entry) => entry.id === objectId)) return err("Unknown custom object ID.");
  if (getObjectUsage(input.workspace, objectId).length > 0)
    return err("Remove this object's placements and replacements before deleting its definition.");
  return compileScriptWorkspace(deleteObjectDefinition(input.workspace, objectId))
    .map((workspace) => ({ ...input, workspace }));
}

function geometryItems(input: LevelProjectInput, kind: GeometryKind): readonly unknown[] {
  if (kind === "fence") return input.data.fenceData?.Fenc[1000].obj ?? [];
  if (kind === "spline") return input.data.splineData?.Spln[1000].obj ?? [];
  return input.data.liquidData?.Liqd[1000].obj ?? [];
}

function removeFence(input: LevelProjectInput, index: number): EditResult {
  const fenceData = input.data.fenceData ? structuredClone(input.data.fenceData) : undefined;
  if (!fenceData) return err("This level has no fences.");
  fenceData.Fenc[1000].obj.splice(index, 1);
  if (fenceData.FnNb) Reflect.deleteProperty(fenceData.FnNb, index);
  return ok({ ...input, data: { ...input.data, fenceData } });
}

function removeSpline(input: LevelProjectInput, index: number): EditResult {
  const splineData = input.data.splineData ? structuredClone(input.data.splineData) : undefined;
  if (!splineData) return err("This level has no splines.");
  splineData.Spln[1000].obj.splice(index, 1);
  const key = 1000 + index;
  if (splineData.SpNb) Reflect.deleteProperty(splineData.SpNb, key);
  if (splineData.SpPt) Reflect.deleteProperty(splineData.SpPt, key);
  if (splineData.SpIt) Reflect.deleteProperty(splineData.SpIt, key);
  return ok({ ...input, data: { ...input.data, splineData } });
}

function removeWater(input: LevelProjectInput, index: number): EditResult {
  const liquidData = input.data.liquidData ? structuredClone(input.data.liquidData) : undefined;
  if (!liquidData) return err("This level has no water.");
  liquidData.Liqd[1000].obj.splice(index, 1);
  return ok({ ...input, data: { ...input.data, liquidData } });
}

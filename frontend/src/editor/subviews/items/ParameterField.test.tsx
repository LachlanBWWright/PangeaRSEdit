import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { normalizeParamDescription } from "@/data/items/itemParams";
import { ParameterField } from "./ParameterField";

it("keeps an imported value until a valid replacement is entered", async () => {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  const commit = vi.fn();
  const param = normalizeParamDescription("bugdom", {
    type: "Integer",
    description: "Height table entry",
    min: 0,
    max: 5,
    codeSample: { code: "yTable[parm[2]]", fileName: "Liquids.c", lineNumber: 321 },
  });

  await act(async () => {
    root.render(<ParameterField paramIndex={2} param={param} value={200} onValueChange={commit} />);
  });
  const input = host.querySelector("input");
  expect(input?.value).toBe("200");
  expect(input?.getAttribute("aria-invalid")).toBe("true");

  await act(async () => {
    if (!input) return;
    input.focus();
    input.value = "6";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  expect(commit).not.toHaveBeenCalled();

  await act(async () => {
    if (!input) return;
    input.value = "5";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });
  expect(commit).toHaveBeenCalledExactlyOnceWith(5);
  await act(async () => root.unmount());
  host.remove();
});

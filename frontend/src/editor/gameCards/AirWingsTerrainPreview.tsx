import { useCallback, useId, useState } from "react";
import { z } from "zod";
import { Label } from "@/components/ui/label";
import type { AirWingsTerrain } from "@/modelParsers/parseAirWingsTerrain";
import { drawAirWingsTerrain, type AirWingsTerrainLayer } from "./drawAirWingsTerrain";

const layerSchema = z.enum(["textures", "elevation"]);

export function AirWingsTerrainPreview({ terrain }: { terrain: AirWingsTerrain }) {
  const id = useId();
  const [layer, setLayer] = useState<AirWingsTerrainLayer>("textures");
  const canvasRef = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas) drawAirWingsTerrain(canvas, terrain, layer);
  }, [terrain, layer]);

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Terrain view</Label>
      <select id={id} value={layer} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
        onChange={(event) => {
          const result = layerSchema.safeParse(event.currentTarget.value);
          if (result.success) setLayer(result.data);
        }}>
        <option value="textures">Textures</option>
        <option value="elevation">Elevation (lighter is higher)</option>
      </select>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={layer === "textures" ? "Air Wings terrain texture map" : "Air Wings terrain elevation map"}
        className="h-auto w-full rounded-md border border-border bg-slate-900"
      />
    </div>
  );
}

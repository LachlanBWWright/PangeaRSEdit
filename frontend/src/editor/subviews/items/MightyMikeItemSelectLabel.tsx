import { memo, useEffect, useState } from "react";
import { useAtomValue } from "jotai";
import { useAssetState } from "@/assets/useAssetState";
import { Globals } from "@/data/globals/globals";
import { getItemName } from "@/data/items/getItemNames";
import { loadItemImage, type ItemFrameImage } from "@/utils/mightyMikeShapeImageLoader";
import { TileCanvas } from "../shared/TileCanvas";

export const MightyMikeItemSelectLabel = memo(function MightyMikeItemSelectLabel({
  itemType,
  scene,
}: {
  itemType: number;
  scene: string | null | undefined;
}) {
  const globals = useAtomValue(Globals);
  const [previewImage, setPreviewImage] = useState<ItemFrameImage | null>(null);
  const { revision } = useAssetState();

  // Sprite decoding is async and keyed on the asset revision, so it has to be synchronised as an effect.
  useEffect(() => {
    let cancelled = false;
    void loadItemImage(itemType, scene ?? undefined).then((result) => {
      if (!cancelled) setPreviewImage(result.isOk() ? result.value : null);
    });
    return () => {
      cancelled = true;
    };
  }, [itemType, scene, revision]);

  return (
    <div className="flex items-center gap-2">
      {previewImage ? (
        <span className="flex h-6 w-10 shrink-0 items-center justify-center overflow-hidden rounded border border-border/60 bg-muted">
          <TileCanvas image={previewImage.canvas} size={24} />
        </span>
      ) : null}
      <span>{getItemName(globals, itemType)}</span>
    </div>
  );
});

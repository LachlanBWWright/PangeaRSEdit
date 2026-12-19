import { ImageEditor } from "@/components/ImageEditor";
import { saveWholeMapImageData } from "./SupertileMenuHelpers";

type WholeMapApplyMode = "non-empty" | "regenerate-all";

interface WholeMapTextureEditorProps {
  readonly isOpen: boolean;
  readonly imageUrl: string;
  readonly overlayImage: HTMLCanvasElement | null;
  readonly onClose: () => void;
  readonly applyCanvasToMap: (canvas: HTMLCanvasElement, mode: WholeMapApplyMode) => void;
}

export function WholeMapTextureEditor({ isOpen, imageUrl, overlayImage, onClose, applyCanvasToMap }: WholeMapTextureEditorProps) {
  const save = (mode: WholeMapApplyMode) => async (editedImageData: ImageData) =>
    saveWholeMapImageData(editedImageData, mode, applyCanvasToMap);

  return (
    <ImageEditor
      key={isOpen ? "open" : "closed"}
      isOpen={isOpen}
      onClose={onClose}
      imageUrl={imageUrl}
      overlayImage={overlayImage}
      imageName="Whole map texture"
      saveActions={[
        { label: "Update non-empty tiles", onSave: save("non-empty") },
        { label: "Save all tiles", onSave: save("regenerate-all") },
      ]}
      onSave={save("non-empty")}
    />
  );
}

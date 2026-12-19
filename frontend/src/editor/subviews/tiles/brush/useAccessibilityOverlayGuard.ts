import { useEffect } from "react";
import { useAtom } from "jotai";
import { ShowAccessibilityOverlay } from "@/data/tiles/tileAtoms";

/**
 * The overlay atom is read by the canvas renderer too, so it must be switched off (not just hidden in the
 * menu) when the loaded level lacks the data needed to draw it.
 */
export function useAccessibilityOverlayGuard(available: boolean): void {
  const [show, setShow] = useAtom(ShowAccessibilityOverlay);
  useEffect(() => {
    if (!available && show) setShow(false);
  }, [available, show, setShow]);
}

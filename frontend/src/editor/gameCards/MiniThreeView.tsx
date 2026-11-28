import { Suspense, useRef, useState, useEffect, useCallback } from "react";
import { ModelCanvas } from "@/pages/ModelCanvas";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Game } from "@/data/globals/globals";
import type { AnimationAction, AnimationMixer } from "three";
import type { AnimationInfo } from "@/components/AnimationViewer";
import { cn } from "@/lib/utils";
import { reportAssetFailure, resetAssets } from "@/assets/assetState";
import { useAssetState } from "@/assets/useAssetState";
import {
  getDefaultAnimationName,
  pickTargetAnimation,
  resolveGltfUrl,
} from "@/editor/gameCards/miniThreeViewState";

export function MiniThreeView({
  gltfUrl,
  gameType,
  className,
}: {
  gltfUrl?: string;
  gameType: Game;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const actionRef = useRef<AnimationAction | null>(null);

  const { revision } = useAssetState();
  const resolvedGltfUrl = resolveGltfUrl(gltfUrl, revision);
  const defaultAnimationName = getDefaultAnimationName(gameType);
  const handleError = useCallback((error: Error) => {
    reportAssetFailure({ code: "preview", url: resolvedGltfUrl ?? "", message: error.message });
  }, [resolvedGltfUrl]);

  const handleAnimationsReady = useCallback(
    (animationInfos: AnimationInfo[], mixer: AnimationMixer | null) => {
      actionRef.current?.stop();
      if (!mixer || animationInfos.length === 0) {
        actionRef.current = null;
        return;
      }
      const target = pickTargetAnimation(animationInfos, defaultAnimationName);
      if (!target) {
        return;
      }
      const action = mixer.clipAction(target.clip);
      action.reset();
      action.play();
      actionRef.current = action;
    },
    [defaultAnimationName],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let mountedTimeout: number | null = null;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          // Delay mount slightly to avoid rapid mount/unmount during scrolling
          mountedTimeout = window.setTimeout(() => setMounted(true), 150);
        } else {
          if (mountedTimeout) {
            clearTimeout(mountedTimeout);
            mountedTimeout = null;
          }
          // Don't unmount immediately to avoid thrash; keep model mounted once visible
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (mountedTimeout) clearTimeout(mountedTimeout);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full bg-transparent rounded-md overflow-hidden",
        className ?? "h-56",
      )}
      style={{ contain: "paint" }}
    >
      <ErrorBoundary key={resolvedGltfUrl ?? "none"} onError={handleError} onRetry={resetAssets}>
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-gray-300">
              Loading preview…
            </div>
          }
        >
          {mounted && resolvedGltfUrl ? (
            <ModelCanvas
              gltfUrl={resolvedGltfUrl}
              setModelNodes={() => {
                /* no-op in mini view */
              }}
              onSceneReady={() => {
                /* no-op in mini view */
              }}
              onAnimationsReady={handleAnimationsReady}
              wireframeMode={false}
              showSkeleton={false}
              logBonePositions={false}
              gameType={gameType}
              previewLighting
              previewAttachments={
                gameType === Game.OTTO_MATIC ||
                gameType === Game.BILLY_FRONTIER ||
                gameType === Game.CRO_MAG
              }
              cameraDistanceMultiplier={
                gameType === Game.CRO_MAG ? 1.2 : undefined
              }
              autoRotate
              autoRotateSpeed={1.5}
            />
          ) : mounted ? (
            <div className="flex h-full items-center justify-center text-gray-300">
              No Model
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-gray-300">
              Preview
            </div>
          )}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

import { z } from "zod";

const softwareRenderer = /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i;

export function readWebGLRenderer(context: unknown): string | undefined {
  const webGl =
    (typeof WebGLRenderingContext !== "undefined" && context instanceof WebGLRenderingContext) ||
    (typeof WebGL2RenderingContext !== "undefined" && context instanceof WebGL2RenderingContext);
  if (!webGl) return undefined;

  const debug = context.getExtension("WEBGL_debug_renderer_info");
  const renderer = z.string().safeParse(
    context.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER),
  );
  return renderer.success ? renderer.data : undefined;
}

export function isSoftwareWebGL(renderer?: string): boolean {
  return softwareRenderer.test(renderer ?? "");
}

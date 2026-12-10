import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";

const { values } = parseArgs({ options: {
  root: { type: "string", default: "public/generated/pangea-ports/wasm" },
  output: { type: "string", default: "/tmp/pangea-wasm-perf" },
  game: { type: "string", multiple: true },
  mode: { type: "string", default: "default" },
  seconds: { type: "string", default: "5" },
  level: { type: "string", default: "0" },
  width: { type: "string", default: "960" },
  height: { type: "string", default: "720" },
  profile: { type: "boolean", default: false },
  "count-uploads": { type: "boolean", default: false },
  "max-p95": { type: "string" },
} });

const pages = {
  billyfrontier: "billyfrontier.html", bugdom: "game.html", bugdom2: "Bugdom2.html",
  cromagrally: "CroMagRally.html", mightymike: "index.html", nanosaur: "index.html",
  nanosaur2: "Nanosaur2.html", ottomatic: "OttoMatic.html",
};
const games = values.game ?? Object.keys(pages);
const root = resolve(values.root);
const output = resolve(values.output);
const seconds = Number(values.seconds);
const viewport = { width: Number(values.width), height: Number(values.height) };
const maxP95 = values["max-p95"] === undefined ? Infinity : Number(values["max-p95"]);
const browserModes = { default: [], software: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"], egl: ["--use-angle=gl-egl", "--enable-gpu"] };
if (!Number.isFinite(seconds) || seconds < 2 || seconds > 120 || !Object.hasOwn(browserModes, values.mode) ||
    !Object.values(viewport).every((size) => Number.isInteger(size) && size > 0) ||
    !(maxP95 > 0) || !games.every((game) => Object.hasOwn(pages, game))) {
  process.stderr.write("Invalid benchmark duration, renderer mode, viewport, threshold, or game.\n");
  process.exit(2);
}

const contentTypes = { ".html": "text/html", ".js": "text/javascript", ".wasm": "application/wasm", ".data": "application/octet-stream" };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");
    const file = resolve(root, "." + decodeURIComponent(url.pathname));
    const path = relative(root, file);
    if (!path || path.startsWith("..")) return response.writeHead(404).end();
    const info = await stat(file);
    if (!info.isFile()) return response.writeHead(404).end();
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(file)] ?? "application/octet-stream",
      "Content-Length": info.size,
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    });
    createReadStream(file).once("error", () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

function installMeter(countUploads) {
  const meter = { draws: 0, bufferUploads: 0, bufferBytes: 0, frames: [], drawingFrames: [], longTasks: [], contexts: [], collecting: false };
  globalThis.wasmPerf = meter;
  const getContext = HTMLCanvasElement.prototype.getContext;
  const seen = new WeakSet();
  HTMLCanvasElement.prototype.getContext = function (type, ...args) {
    const context = getContext.call(this, type, ...args);
    if (context && !seen.has(context)) {
      seen.add(context);
      const info = type.startsWith("webgl") ? context.getExtension("WEBGL_debug_renderer_info") : null;
      meter.contexts.push({ type, renderer: info ? context.getParameter(info.UNMASKED_RENDERER_WEBGL) : null });
      if (countUploads && typeof context.bufferData === "function") {
        const bufferData = context.bufferData;
        context.bufferData = function (target, data, usage, ...extra) {
          if (meter.collecting && typeof data !== "number" && data) {
            meter.bufferUploads++;
            const elementBytes = data.BYTES_PER_ELEMENT ?? 1;
            const offset = (extra[0] ?? 0) * elementBytes;
            meter.bufferBytes += extra[1] > 0 ? extra[1] * elementBytes : data.byteLength - offset;
          }
          return bufferData.call(this, target, data, usage, ...extra);
        };
      }
      for (const method of ["drawArrays", "drawElements", "blitFramebuffer", "putImageData", "drawImage"]) {
        const draw = context[method];
        if (typeof draw !== "function") continue;
        context[method] = function (...drawArgs) {
          meter.draws++;
          return draw.apply(this, drawArgs);
        };
      }
    }
    return context;
  };
  let draws = 0;
  function frame(time) {
    if (meter.collecting) {
      meter.frames.push(time);
      if (meter.draws !== draws) meter.drawingFrames.push(time);
    }
    draws = meter.draws;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  new PerformanceObserver((list) => {
    if (meter.collecting) meter.longTasks.push(...list.getEntries().map((task) => task.duration));
  }).observe({ type: "longtask" });
}

function timing(timestamps) {
  const gaps = timestamps.slice(1).map((time, i) => time - timestamps[i]);
  const sorted = gaps.toSorted((a, b) => a - b);
  const percentile = (fraction) => sorted.length ? Number(sorted[Math.ceil(sorted.length * fraction) - 1].toFixed(2)) : null;
  return {
    frames: timestamps.length, p50Ms: percentile(.50), p95Ms: percentile(.95), p99Ms: percentile(.99),
    maxMs: percentile(1), over33ms: gaps.filter((gap) => gap > 33.5).length,
    over50ms: gaps.filter((gap) => gap > 50).length,
  };
}

async function runGame(browser, game, base) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const missing = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) missing.push(new URL(response.url()).pathname);
  });
  await page.addInitScript(installMeter, values["count-uploads"]);
  try {
    const started = Date.now();
    const parameter = game === "cromagrally" ? "track" : "level";
    await page.goto(`${base}/${game}/${pages[game]}?${parameter}=${encodeURIComponent(values.level)}&embed=1`, { waitUntil: "domcontentloaded" });
    if (game === "bugdom2") await page.locator("#play-btn").click({ timeout: 25000 });
    await page.waitForFunction(() => globalThis.wasmPerf.draws > 30, undefined, { timeout: 25000 });
    const firstDrawMs = Date.now() - started;
    await page.waitForTimeout(3000);
    const cdp = values.profile ? await page.context().newCDPSession(page) : null;
    if (cdp) {
      await cdp.send("Profiler.enable");
      await cdp.send("Profiler.start");
    }
    const sample = await page.evaluate(async (durationMs) => {
      const meter = globalThis.wasmPerf;
      meter.collecting = true;
      const start = performance.now();
      const initialDraws = meter.draws;
      await new Promise((settle) => setTimeout(settle, durationMs));
      meter.collecting = false;
      const canvas = document.querySelector("canvas");
      return { ...meter, durationMs: performance.now() - start, draws: meter.draws - initialDraws,
        canvas: canvas ? { width: canvas.width, height: canvas.height } : null,
        levelLabel: document.querySelector("#current-level")?.textContent?.trim() ?? null,
        reportedLevel: globalThis.PangeaGame?.getCurrentLevel?.() ?? null };
    }, seconds * 1000);
    if (cdp) {
      const { profile } = await cdp.send("Profiler.stop");
      await writeFile(resolve(output, `${game}-${values.mode}.cpuprofile`), JSON.stringify(profile));
    }
    return { game, firstDrawMs, durationMs: Math.round(sample.durationMs), contexts: sample.contexts, canvas: sample.canvas,
      levelLabel: sample.levelLabel, reportedLevel: sample.reportedLevel, draws: sample.draws,
      ...(values["count-uploads"] ? { bufferUploads: sample.bufferUploads, bufferBytes: sample.bufferBytes } : {}),
      browserFrames: timing(sample.frames),
      gameFrames: timing(sample.drawingFrames), longTasks: sample.longTasks.map(Math.round), errors, missing: [...new Set(missing)] };
  } catch (error) {
    return { game, error: String(error), errors, missing: [...new Set(missing)] };
  } finally {
    await page.close();
  }
}

await mkdir(output, { recursive: true });
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
let browser;
try {
  browser = await chromium.launch({ headless: true, args: browserModes[values.mode],
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
  const results = [];
  for (const game of games) {
    const result = await runGame(browser, game, `http://127.0.0.1:${server.address().port}`);
    results.push(result);
    process.stdout.write(JSON.stringify(result) + "\n");
  }
  await writeFile(resolve(output, `summary-${values.mode}.json`), JSON.stringify({
    mode: values.mode, chromiumVersion: browser.version(), root, viewport, level: values.level, results,
  }, null, 2));
  if (results.some((result) => result.error || result.errors.length > 0 || result.gameFrames.frames < 10 || result.gameFrames.p95Ms > maxP95)) process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
}

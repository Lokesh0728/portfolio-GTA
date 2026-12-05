import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpegPath = require("ffmpeg-static");
const ffprobePath = require("ffprobe-static").path;

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "raw-clips");
const PUBLIC_FRAMES_DIR = path.join(ROOT, "public", "frames");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "frames-manifest.json");
const RESUME_SRC = path.join(ROOT, "resume", "Lokesh_R_Full_Stack_Developer_Resume.pdf");
const RESUME_DEST = path.join(ROOT, "public", "resume", "Lokesh_R_Full_Stack_Developer_Resume.pdf");

const CLIP_ORDER = [
  { id: "shotC", title: "Drone Dive Intro", fileStartOffset: 0, trimEnd: 0 },
  { id: "clip1", title: "Walk to the Car · Marina", fileStartOffset: 12, trimEnd: 17 },
  { id: "clip2", title: "Neon Street", fileStartOffset: 9, trimEnd: 0 },
  { id: "shotA", title: "Car-Window Shots", fileStartOffset: 0, trimEnd: 0 },
  { id: "clip3", title: "Highway Billboard", fileStartOffset: 20, trimEnd: 0 },
  { id: "clip4", title: "Drive-In Screen", fileStartOffset: 40, trimEnd: 0 },
  { id: "clip5", title: "Blimp Over the Bridge", fileStartOffset: 26, trimEnd: 0 },
];

const VARIANTS = [
  { name: "desktop", width: 1920, quality: 88 },
  { name: "mobile", width: 960, quality: 85 },
];

function resolveClipFile(clipId) {
  const files = fs.readdirSync(RAW_DIR);
  const match = files.find(
    (file) => file.toLowerCase() === `${clipId.toLowerCase()}.mp4`
  );
  if (!match) {
    throw new Error(`Missing raw clip for "${clipId}" in ${RAW_DIR}`);
  }
  return path.join(RAW_DIR, match);
}

function probeVideo(filePath) {
  const stdout = execFileSync(ffprobePath, [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,r_frame_rate,duration",
    "-of",
    "json",
    filePath,
  ]).toString("utf8");

  const stream = JSON.parse(stdout).streams[0];
  const [num, den] = stream.r_frame_rate.split("/").map(Number);
  const fps = den ? num / den : num;
  return {
    width: Number(stream.width),
    height: Number(stream.height),
    fps: Number(fps.toFixed(3)),
    duration: Number(Number(stream.duration).toFixed(3)),
  };
}

function extractVariant(inputPath, outDir, width, quality) {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const outputPattern = path.join(outDir, "frame_%04d.webp");
  const args = [
    "-y",
    "-i",
    inputPath,
    "-fps_mode",
    "passthrough",
    "-vf",
    `scale=${width}:-2:flags=lanczos`,
    "-c:v",
    "libwebp",
    "-lossless",
    "0",
    "-q:v",
    String(quality),
    "-preset",
    "picture",
    "-compression_level",
    "4",
    outputPattern,
  ];

  const result = spawnSync(ffmpegPath, args, { stdio: "pipe" });
  if (result.status !== 0) {
    throw new Error(
      `ffmpeg failed for ${inputPath} (${width}px): ${result.stderr?.toString("utf8")}`
    );
  }

  const frames = fs
    .readdirSync(outDir)
    .filter((f) => f.endsWith(".webp"))
    .sort();
  return frames.length;
}

function main() {
  if (!fs.existsSync(RAW_DIR)) {
    throw new Error(`raw-clips directory not found at ${RAW_DIR}`);
  }

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  if (fs.existsSync(RESUME_SRC)) {
    fs.mkdirSync(path.dirname(RESUME_DEST), { recursive: true });
    fs.copyFileSync(RESUME_SRC, RESUME_DEST);
    console.log(`Copied resume PDF -> ${path.relative(ROOT, RESUME_DEST)}`);
  }

  const clipsManifest = [];
  let globalCursor = 0;

  for (const clip of CLIP_ORDER) {
    const inputPath = resolveClipFile(clip.id);
    const meta = probeVideo(inputPath);
    console.log(
      `\n[${clip.id}] Extracting ${path.basename(inputPath)} (${meta.width}x${meta.height} @ ${meta.fps}fps, ${meta.duration}s)...`
    );

    const counts = {};
    for (const variant of VARIANTS) {
      const outDir = path.join(PUBLIC_FRAMES_DIR, variant.name, clip.id);
      const count = extractVariant(
        inputPath,
        outDir,
        variant.width,
        variant.quality
      );
      counts[variant.name] = count;
      console.log(
        `  -> ${variant.name} (${variant.width}px, q=${variant.quality}): ${count} WebP frames`
      );
    }

    const rawFrameCount = counts.desktop;
    if (counts.desktop !== counts.mobile) {
      throw new Error(
        `Frame count mismatch for ${clip.id}: desktop=${counts.desktop}, mobile=${counts.mobile}`
      );
    }

    const fileStartOffset = clip.fileStartOffset ?? 0;
    const trimEnd = clip.trimEnd ?? 0;
    const frameCount = Math.max(0, rawFrameCount - fileStartOffset - trimEnd);
    const aspectHeight1920 = Math.round((1920 * meta.height) / meta.width);
    const aspectHeight960 = Math.round((960 * meta.height) / meta.width);

    clipsManifest.push({
      id: clip.id,
      title: clip.title,
      fps: meta.fps,
      duration: meta.duration,
      fileStartOffset,
      frameCount,
      startFrame: globalCursor,
      endFrame: globalCursor + frameCount - 1,
      desktop: {
        width: 1920,
        height: aspectHeight1920,
        basePath: `/frames/desktop/${clip.id}`,
      },
      mobile: {
        width: 960,
        height: aspectHeight960,
        basePath: `/frames/mobile/${clip.id}`,
      },
    });

    globalCursor += frameCount;
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalFrames: globalCursor,
    clips: clipsManifest,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(
    `\nDone! Total frames: ${globalCursor}. Manifest saved to ${path.relative(ROOT, MANIFEST_PATH)}`
  );
}

main();

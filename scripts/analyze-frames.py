import os
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.getcwd()
MOBILE_DIR = os.path.join(ROOT, "public", "frames", "mobile")
SCRATCH_DIR = r"C:\Users\Lokesh\.gemini\antigravity\brain\1adbfd0c-4adf-48cd-9304-8d7621301ffb\scratch"
os.makedirs(SCRATCH_DIR, exist_ok=True)


def analyze_flashes(clip_id: str):
    clip_dir = os.path.join(MOBILE_DIR, clip_id)
    files = sorted(f for f in os.listdir(clip_dir) if f.endswith(".webp"))
    means = []
    max_bright_frac = []
    for f in files:
        img = Image.open(os.path.join(clip_dir, f)).convert("RGB")
        arr = np.asarray(img, dtype=np.float32)
        lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
        means.append(float(lum.mean()))
        # Warm bright highlights (muzzle flash / sparks)
        warm = (arr[:, :, 0] > 235) & (arr[:, :, 1] > 175) & (arr[:, :, 2] < 220)
        bright = lum > 240
        max_bright_frac.append(float((warm | bright).mean()))

    means_arr = np.array(means)
    deltas = np.diff(means_arr, prepend=means_arr[0])
    bright_arr = np.array(max_bright_frac)
    bright_deltas = np.diff(bright_arr, prepend=bright_arr[0])

    # Combined spike score
    score = np.maximum(deltas, 0) * 0.6 + np.maximum(bright_deltas * 1000.0, 0) * 0.4
    top_indices = np.argsort(score)[::-1][:15]
    print(f"\n=== Flash candidates for {clip_id} (total {len(files)} frames) ===")
    for idx in sorted(top_indices):
        print(
            f"  frame {idx:3d} (file frame_{idx+1:04d}): mean={means_arr[idx]:6.2f}, "
            f"delta={deltas[idx]:+6.2f}, bright={bright_arr[idx]*100:5.2f}%, score={score[idx]:6.2f}"
        )


def make_grid(clip_id: str, frame_indices: list[int], out_name: str, with_grid=True):
    clip_dir = os.path.join(MOBILE_DIR, clip_id)
    cols = 3
    rows = (len(frame_indices) + cols - 1) // cols
    thumb_w, thumb_h = 640, 360
    canvas = Image.new("RGB", (cols * thumb_w, rows * thumb_h), (10, 10, 14))
    draw = ImageDraw.Draw(canvas)

    for i, idx in enumerate(frame_indices):
        fname = f"frame_{idx+1:04d}.webp"
        fpath = os.path.join(clip_dir, fname)
        if not os.path.exists(fpath):
            continue
        im = Image.open(fpath).convert("RGB").resize((thumb_w, thumb_h))
        d = ImageDraw.Draw(im)
        if with_grid:
            for g in range(1, 10):
                gx = int(thumb_w * g / 10)
                gy = int(thumb_h * g / 10)
                d.line([(gx, 0), (gx, thumb_h)], fill=(0, 255, 255), width=1)
                d.line([(0, gy), (thumb_w, gy)], fill=(0, 255, 255), width=1)
                d.text((gx + 2, 2), f".{g}", fill=(255, 230, 0))
                d.text((2, gy + 2), f".{g}", fill=(255, 230, 0))
        d.rectangle([(4, thumb_h - 24), (160, thumb_h - 4)], fill=(0, 0, 0))
        d.text((10, thumb_h - 20), f"{clip_id} f={idx} ({fname})", fill=(255, 160, 40))

        cx = (i % cols) * thumb_w
        cy = (i // cols) * thumb_h
        canvas.paste(im, (cx, cy))

    out_path = os.path.join(SCRATCH_DIR, out_name)
    canvas.save(out_path, "PNG")
    print(f"Saved contact sheet: {out_path}")


if __name__ == "__main__":
    for s in ["shotA", "shotB"]:
        analyze_flashes(s)

    # Sample keyframes across every clip for visual inspection + corner calibration
    for cid in ["shotC", "shotA", "shotB"]:
        clip_dir = os.path.join(MOBILE_DIR, cid)
        n = len([f for f in os.listdir(clip_dir) if f.endswith(".webp")])
        idxs = [int(round(x)) for x in np.linspace(0, n - 1, 9)]
        make_grid(cid, idxs, f"{cid}_overview.png", with_grid=True)

    for cid in ["clip1", "clip2", "clip3", "clip4", "clip5"]:
        clip_dir = os.path.join(MOBILE_DIR, cid)
        n = len([f for f in os.listdir(clip_dir) if f.endswith(".webp")])
        # Inspect full range + dense final half where boards are steady
        idxs = sorted(set([0, 30, 60, 90, 110, 130, 150, 170, n - 1]))
        make_grid(cid, idxs, f"{cid}_overview.png", with_grid=True)

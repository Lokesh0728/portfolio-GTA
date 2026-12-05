import type { CornerKeyframe } from "@/lib/perspective";

/**
 * Calibrated muzzle-flash frame indices (0-based local frames)
 * detected via ROI luminance & warm-highlight spike analysis.
 */
export const SHOT_FLASH_FRAMES = {
  shotA: [43, 51, 59],
  shotB: [43, 51, 59],
} as const;

export interface BoardConfig {
  clipId: "clip1" | "clip2" | "clip3" | "clip4" | "clip5";
  /** Virtual pixel dimensions of the DOM board before matrix3d warp */
  virtualWidth: number;
  virtualHeight: number;
  keyframes: CornerKeyframe[];
}

/**
 * Four-corner normalized [0..1] screen keyframes [TL, TR, BR, BL]
 * aligned to trimmed local clip frames (accounting for fileStartOffset).
 */
export const BOARD_TRACKING: Record<BoardConfig["clipId"], BoardConfig> = {
  // Clip 1: Hotel facade white LED screen (fileStartOffset=12, local frames 8..131)
  clip1: {
    clipId: "clip1",
    virtualWidth: 500,
    virtualHeight: 330,
    keyframes: [
      {
        frame: 8,
        opacity: 0,
        quad: [
          { x: 0.706, y: 0.098 },
          { x: 0.806, y: 0.098 },
          { x: 0.806, y: 0.196 },
          { x: 0.706, y: 0.196 },
        ],
      },
      {
        frame: 16,
        opacity: 1,
        quad: [
          { x: 0.706, y: 0.098 },
          { x: 0.806, y: 0.098 },
          { x: 0.806, y: 0.196 },
          { x: 0.706, y: 0.196 },
        ],
      },
      {
        frame: 53,
        opacity: 1,
        quad: [
          { x: 0.706, y: 0.098 },
          { x: 0.806, y: 0.098 },
          { x: 0.806, y: 0.196 },
          { x: 0.706, y: 0.196 },
        ],
      },
      {
        frame: 93,
        opacity: 1,
        quad: [
          { x: 0.708, y: 0.098 },
          { x: 0.806, y: 0.098 },
          { x: 0.806, y: 0.195 },
          { x: 0.708, y: 0.195 },
        ],
      },
      {
        frame: 122,
        opacity: 1,
        quad: [
          { x: 0.708, y: 0.100 },
          { x: 0.804, y: 0.100 },
          { x: 0.804, y: 0.194 },
          { x: 0.708, y: 0.194 },
        ],
      },
      {
        frame: 131,
        opacity: 0,
        quad: [
          { x: 0.708, y: 0.100 },
          { x: 0.804, y: 0.100 },
          { x: 0.804, y: 0.194 },
          { x: 0.708, y: 0.194 },
        ],
      },
    ],
  },

  // Clip 2: Downtown cyan-framed white marquee sign (fileStartOffset=9, local frames 38..112)
  clip2: {
    clipId: "clip2",
    virtualWidth: 560,
    virtualHeight: 300,
    keyframes: [
      {
        frame: 38,
        opacity: 0,
        quad: [
          { x: 0.790, y: 0.325 },
          { x: 0.892, y: 0.295 },
          { x: 0.892, y: 0.365 },
          { x: 0.790, y: 0.380 },
        ],
      },
      {
        frame: 48,
        opacity: 1,
        quad: [
          { x: 0.782, y: 0.320 },
          { x: 0.894, y: 0.285 },
          { x: 0.894, y: 0.358 },
          { x: 0.782, y: 0.376 },
        ],
      },
      {
        frame: 65,
        opacity: 1,
        quad: [
          { x: 0.745, y: 0.308 },
          { x: 0.905, y: 0.258 },
          { x: 0.905, y: 0.335 },
          { x: 0.745, y: 0.365 },
        ],
      },
      {
        frame: 77,
        opacity: 1,
        quad: [
          { x: 0.715, y: 0.295 },
          { x: 0.918, y: 0.228 },
          { x: 0.918, y: 0.312 },
          { x: 0.715, y: 0.358 },
        ],
      },
      {
        frame: 89,
        opacity: 1,
        quad: [
          { x: 0.772, y: 0.222 },
          { x: 0.985, y: 0.155 },
          { x: 0.985, y: 0.305 },
          { x: 0.772, y: 0.340 },
        ],
      },
      {
        frame: 101,
        opacity: 1,
        quad: [
          { x: 0.822, y: 0.210 },
          { x: 0.996, y: 0.160 },
          { x: 0.996, y: 0.315 },
          { x: 0.822, y: 0.340 },
        ],
      },
      {
        frame: 112,
        opacity: 0,
        quad: [
          { x: 0.862, y: 0.205 },
          { x: 0.996, y: 0.170 },
          { x: 0.996, y: 0.325 },
          { x: 0.862, y: 0.342 },
        ],
      },
    ],
  },

  // Clip 3: Coastal highway giant LED billboard (fileStartOffset=20, local frames 88..171)
  clip3: {
    clipId: "clip3",
    virtualWidth: 780,
    virtualHeight: 420,
    keyframes: [
      {
        frame: 88,
        opacity: 0,
        quad: [
          { x: 0.592, y: 0.205 },
          { x: 0.716, y: 0.165 },
          { x: 0.716, y: 0.355 },
          { x: 0.592, y: 0.360 },
        ],
      },
      {
        frame: 98,
        opacity: 1,
        quad: [
          { x: 0.586, y: 0.192 },
          { x: 0.734, y: 0.148 },
          { x: 0.734, y: 0.352 },
          { x: 0.586, y: 0.358 },
        ],
      },
      {
        frame: 110,
        opacity: 1,
        quad: [
          { x: 0.576, y: 0.175 },
          { x: 0.762, y: 0.115 },
          { x: 0.762, y: 0.348 },
          { x: 0.576, y: 0.355 },
        ],
      },
      {
        frame: 125,
        opacity: 1,
        quad: [
          { x: 0.562, y: 0.172 },
          { x: 0.788, y: 0.098 },
          { x: 0.788, y: 0.348 },
          { x: 0.562, y: 0.355 },
        ],
      },
      {
        frame: 135,
        opacity: 1,
        quad: [
          { x: 0.562, y: 0.165 },
          { x: 0.814, y: 0.088 },
          { x: 0.814, y: 0.348 },
          { x: 0.562, y: 0.355 },
        ],
      },
      {
        frame: 145,
        opacity: 1,
        quad: [
          { x: 0.565, y: 0.158 },
          { x: 0.862, y: 0.078 },
          { x: 0.862, y: 0.348 },
          { x: 0.565, y: 0.352 },
        ],
      },
      {
        frame: 155,
        opacity: 1,
        quad: [
          { x: 0.575, y: 0.150 },
          { x: 0.892, y: 0.075 },
          { x: 0.892, y: 0.352 },
          { x: 0.575, y: 0.352 },
        ],
      },
      {
        frame: 163,
        opacity: 1,
        quad: [
          { x: 0.588, y: 0.140 },
          { x: 0.922, y: 0.070 },
          { x: 0.922, y: 0.355 },
          { x: 0.588, y: 0.352 },
        ],
      },
      {
        frame: 171,
        opacity: 0.95,
        quad: [
          { x: 0.606, y: 0.136 },
          { x: 0.946, y: 0.068 },
          { x: 0.946, y: 0.356 },
          { x: 0.606, y: 0.354 },
        ],
      },
    ],
  },

  // Clip 4: Retro open-air drive-in cinema screen (fileStartOffset=40, local frames 40..151)
  clip4: {
    clipId: "clip4",
    virtualWidth: 920,
    virtualHeight: 460,
    keyframes: [
      {
        frame: 40,
        opacity: 0,
        quad: [
          { x: 0.372, y: 0.192 },
          { x: 0.668, y: 0.192 },
          { x: 0.668, y: 0.382 },
          { x: 0.372, y: 0.382 },
        ],
      },
      {
        frame: 50,
        opacity: 1,
        quad: [
          { x: 0.352, y: 0.180 },
          { x: 0.676, y: 0.180 },
          { x: 0.676, y: 0.386 },
          { x: 0.352, y: 0.386 },
        ],
      },
      {
        frame: 60,
        opacity: 1,
        quad: [
          { x: 0.330, y: 0.168 },
          { x: 0.684, y: 0.168 },
          { x: 0.684, y: 0.390 },
          { x: 0.330, y: 0.390 },
        ],
      },
      {
        frame: 75,
        opacity: 1,
        quad: [
          { x: 0.310, y: 0.148 },
          { x: 0.696, y: 0.148 },
          { x: 0.696, y: 0.398 },
          { x: 0.310, y: 0.398 },
        ],
      },
      {
        frame: 90,
        opacity: 1,
        quad: [
          { x: 0.295, y: 0.125 },
          { x: 0.710, y: 0.125 },
          { x: 0.710, y: 0.408 },
          { x: 0.295, y: 0.408 },
        ],
      },
      {
        frame: 105,
        opacity: 1,
        quad: [
          { x: 0.280, y: 0.105 },
          { x: 0.722, y: 0.105 },
          { x: 0.722, y: 0.415 },
          { x: 0.280, y: 0.415 },
        ],
      },
      {
        frame: 120,
        opacity: 1,
        quad: [
          { x: 0.270, y: 0.098 },
          { x: 0.734, y: 0.098 },
          { x: 0.734, y: 0.418 },
          { x: 0.270, y: 0.418 },
        ],
      },
      {
        frame: 135,
        opacity: 1,
        quad: [
          { x: 0.266, y: 0.095 },
          { x: 0.738, y: 0.095 },
          { x: 0.738, y: 0.420 },
          { x: 0.266, y: 0.420 },
        ],
      },
      {
        frame: 151,
        opacity: 0.95,
        quad: [
          { x: 0.264, y: 0.094 },
          { x: 0.742, y: 0.094 },
          { x: 0.742, y: 0.422 },
          { x: 0.264, y: 0.422 },
        ],
      },
    ],
  },

  // Clip 5: Blimp glowing side screen over bridge (fileStartOffset=26, local frames 118..165)
  clip5: {
    clipId: "clip5",
    virtualWidth: 620,
    virtualHeight: 300,
    keyframes: [
      {
        frame: 118,
        opacity: 0,
        quad: [
          { x: 0.386, y: 0.110 },
          { x: 0.584, y: 0.110 },
          { x: 0.584, y: 0.240 },
          { x: 0.386, y: 0.240 },
        ],
      },
      {
        frame: 124,
        opacity: 1,
        quad: [
          { x: 0.384, y: 0.108 },
          { x: 0.584, y: 0.108 },
          { x: 0.584, y: 0.240 },
          { x: 0.384, y: 0.240 },
        ],
      },
      {
        frame: 138,
        opacity: 1,
        quad: [
          { x: 0.380, y: 0.106 },
          { x: 0.584, y: 0.106 },
          { x: 0.584, y: 0.240 },
          { x: 0.380, y: 0.240 },
        ],
      },
      {
        frame: 149,
        opacity: 1,
        quad: [
          { x: 0.378, y: 0.106 },
          { x: 0.584, y: 0.106 },
          { x: 0.584, y: 0.238 },
          { x: 0.378, y: 0.238 },
        ],
      },
      {
        frame: 165,
        opacity: 1,
        quad: [
          { x: 0.378, y: 0.106 },
          { x: 0.584, y: 0.106 },
          { x: 0.584, y: 0.238 },
          { x: 0.378, y: 0.238 },
        ],
      },
    ],
  },
};

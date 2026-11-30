import type { GradientConfig } from 'hazeglow';

/** Desaturated brand-green halftone used by the login backdrop and the app's top band. */
export const halftoneGradient: GradientConfig = {
  version: 1,
  seed: 7,
  shape: 'band',
  center: [0.5, 0.66],
  size: [1.3, 0.92],
  roundness: 0.85,
  softness: 0.58,
  rotation: 12,
  rampDirection: 1,
  angle: 90,
  warp: 0.45,
  warpScale: 0.9,
  palette: ['#ffffff', '#e7f3eb', '#d2e8da', '#a9cfb7', '#7cae92', '#1e7a4b'],
  background: '#000000',
  mesh: [],
  grain: 0.06,
  motion: 'flow',
  speed: 0.95,
  loop: 0,
  hover: 0.3,
  hoverMode: 'pull',
  effect: 'halftone',
  effectSize: 10,
  effectAmount: 0.72,
};

/** The same green halftone retuned for the short, wide band at the top of app screens. */
export const halftoneBandGradient: GradientConfig = {
  ...halftoneGradient,
  center: [0.5, 0.4],
  size: [1.7, 1.5],
  roundness: 0.92,
  softness: 0.62,
  rotation: 0,
  rampDirection: 1,
  angle: 270,
  warp: 0.3,
  speed: 0.7,
  grain: 0.07,
  effectSize: 9,
  effectAmount: 0.92,
  hover: 0,
};

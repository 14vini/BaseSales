'use client';

import { Hazeglow } from 'hazeglow';
import { halftoneGradient } from './halftone-config';

/**
 * Fixed, non-interactive app backdrop. Hazeglow already renders a still frame
 * and disables hover under prefers-reduced-motion, so no extra motion toggle
 * is needed here. The blurred translucent layer keeps foreground UI readable.
 */
export default function HalftoneBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-info-soft" />
      <Hazeglow
        config={halftoneGradient}
        className="absolute inset-0 h-full w-full"
        style={{ mixBlendMode: 'screen' }}
      />
      <div className="absolute inset-0 bg-page/60 backdrop-blur-lg" />
    </div>
  );
}

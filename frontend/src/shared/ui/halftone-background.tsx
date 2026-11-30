'use client';

import { Hazeglow } from 'hazeglow';
import { halftoneBandGradient } from './halftone-config';

/**
 * Decorative halftone strip for the top of app screens. The parent clip and CSS
 * mask keep the gradient strongest at the top and dissolve it into the page, so
 * the rest of the screen stays calm and readable. Hazeglow already renders a
 * still frame and disables hover under prefers-reduced-motion.
 */
export default function HalftoneBand() {
  return (
    <div aria-hidden="true" className="halftone-band pointer-events-none">
      <Hazeglow
        config={halftoneBandGradient}
        className="absolute inset-0 h-full w-full"
        style={{ mixBlendMode: 'screen' }}
      />
    </div>
  );
}

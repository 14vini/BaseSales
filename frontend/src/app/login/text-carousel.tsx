'use client';

import { useEffect, useState } from 'react';

type TextCarouselProps = {
  lines: string[];
};

export default function TextCarousel({ lines }: TextCarouselProps) {
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reduced || lines.length < 2) return;
    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % lines.length);
    }, 2900);
    return () => window.clearInterval(interval);
  }, [reduced, lines.length]);

  return (
    <div className="login-carousel">
      {lines.map((line, index) => {
        const isActive = index === active;
        return (
          <p
            key={line}
            aria-hidden={!isActive}
            className={`login-carousel-line login-wordmark ${isActive ? 'is-active' : ''}`}
          >
            <span className="login-carousel-text">{line}</span>
            {isActive && <span aria-hidden="true" className="login-caret" />}
          </p>
        );
      })}
    </div>
  );
}

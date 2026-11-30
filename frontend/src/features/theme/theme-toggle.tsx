'use client';

import { useEffect } from 'react';

type Theme = 'light' | 'dark';

const storageKey = 'basesales-theme';

function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(storageKey);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

export default function ThemeToggle() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const stored = readStoredTheme();
    document.documentElement.dataset.theme = stored ?? (media.matches ? 'dark' : 'light');

    function onSystemChange(event: MediaQueryListEvent) {
      if (readStoredTheme()) return;
      document.documentElement.dataset.theme = event.matches ? 'dark' : 'light';
    }

    media.addEventListener('change', onSystemChange);
    return () => media.removeEventListener('change', onSystemChange);
  }, []);

  function toggle() {
    const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      // Theme still applies for this session when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink-soft transition duration-200 hover:scale-105 hover:rotate-6 hover:bg-surface-soft hover:text-ink active:scale-95 motion-reduce:transform-none"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="hidden h-4 w-4 animate-[surface-in_0.28s_cubic-bezier(0.22,1,0.36,1)] dark:block motion-reduce:animate-none"
        aria-hidden="true"
      >
        <path
          d="M12 4V2m0 20v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4m0-12.8 1.4-1.4M5.6 18.4l-1.4 1.4"
          strokeLinecap="round"
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-4 w-4 animate-[surface-in_0.28s_cubic-bezier(0.22,1,0.36,1)] dark:hidden motion-reduce:animate-none"
        aria-hidden="true"
      >
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

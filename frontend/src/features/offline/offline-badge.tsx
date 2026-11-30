'use client';

import { useEffect, useState } from 'react';
import { OFFLINE_QUEUE_EVENT, readQueue, requestOfflineSync } from './offline-queue';

export default function OfflineBadge() {
  const [online, setOnline] = useState(true);
  const [queued, setQueued] = useState(0);

  useEffect(() => {
    function refresh() {
      setOnline(navigator.onLine);
      setQueued(readQueue().length);
    }

    refresh();
    window.addEventListener('online', refresh);
    window.addEventListener('offline', refresh);
    window.addEventListener(OFFLINE_QUEUE_EVENT, refresh);
    return () => {
      window.removeEventListener('online', refresh);
      window.removeEventListener('offline', refresh);
      window.removeEventListener(OFFLINE_QUEUE_EVENT, refresh);
    };
  }, []);

  if (online && queued === 0) return null;

  return (
    <div role="status" aria-live="polite" className="flex items-center gap-2">
      {!online && (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
          Offline
        </span>
      )}
      {queued > 0 && (
        <>
          <span className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft">
            {queued} queued
          </span>
          <button
            type="button"
            onClick={requestOfflineSync}
            aria-label="Sync queued sales"
            title="Sync queued sales"
            className="rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-surface-soft"
          >
            Sync
          </button>
        </>
      )}
    </div>
  );
}

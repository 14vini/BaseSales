'use client';

import { useState, useTransition } from 'react';
import { exportSales } from '@/app/actions';

export default function ExportButton() {
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  function download() {
    setError('');
    startTransition(async () => {
      const result = await exportSales();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const url = URL.createObjectURL(
        new Blob([result.data], { type: 'text/csv;charset=utf-8' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'basesales-sales.csv';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <button
        type="button"
        onClick={download}
        disabled={isPending}
        className="inline-flex items-center rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface-soft disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? 'Exporting...' : 'Export CSV'}
      </button>
      {error && <span className="text-xs text-ink-soft">{error}</span>}
    </div>
  );
}

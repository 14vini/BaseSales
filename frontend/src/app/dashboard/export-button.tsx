'use client';

import { useState, useTransition } from 'react';
import { exportSales } from '@/app/actions';
import Button from '@/shared/ui/Button';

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
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={download}
        loading={isPending}
      >
        {isPending ? 'Exporting…' : 'Export CSV'}
      </Button>
      {error && (
        <span role="alert" className="text-caption text-danger">
          {error}
        </span>
      )}
    </div>
  );
}

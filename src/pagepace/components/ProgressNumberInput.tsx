import React, { useEffect, useState } from 'react';

interface ProgressNumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
  'aria-label': string;
}

/** Keeps an empty draft while editing instead of immediately forcing a zero. */
export function ProgressNumberInput({
  value,
  onChange,
  min = 0,
  max,
  className,
  'aria-label': ariaLabel,
}: ProgressNumberInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const clamp = (next: number) => Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, next));

  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      aria-label={ariaLabel}
      value={draft}
      onChange={(event) => {
        const raw = event.target.value;
        if (raw === '') {
          setDraft('');
          return;
        }
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) return;
        const next = Math.round(clamp(parsed));
        setDraft(String(next));
        if (next !== value) onChange(next);
      }}
      onBlur={() => {
        if (draft !== '') return;
        const next = clamp(min);
        setDraft(String(next));
        if (next !== value) onChange(next);
      }}
      className={className}
    />
  );
}

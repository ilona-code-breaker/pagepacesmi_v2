import { useEffect, useState } from 'react';
import { CopyX } from 'lucide-react';
import { countDuplicates, removeDuplicates } from '../../sync/cloudSync';

/** Shows only when some book is saved twice; removes extra copies after a confirm tap. */
export function DuplicateCleaner() {
  const [count, setCount] = useState(0);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { setCount(countDuplicates()); }, []);
  if (!count) return null;
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
      <span className="text-foreground-soft">{count} duplicate {count === 1 ? 'copy' : 'copies'} found.</span>
      <button type="button"
        onClick={() => { if (!confirm) return setConfirm(true); removeDuplicates(); window.location.reload(); }}
        className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground hover:bg-primary">
        <CopyX className="w-4 h-4" /> {confirm ? 'Tap again to remove' : 'Remove duplicates'}
      </button>
    </div>
  );
}

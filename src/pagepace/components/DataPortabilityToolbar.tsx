import React, { useRef, useState } from 'react';
import { BookEntry, MonthlyGoal } from '../types/book';
import { exportPagePaceData, validateAndParseImport, restoreLists } from '../utils/dataPortability';
import type { NormalizedCsvRow } from '../utils/csvParser';
import { CsvImportModal } from './CsvImportModal';
import {
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  X,
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
} from 'lucide-react';

interface DataPortabilityToolbarProps {
  books: BookEntry[];
  goals: Record<string, MonthlyGoal>;
  onDataImported: (data: { books: BookEntry[]; goals: Record<string, MonthlyGoal> }) => void;
  /** Applies a CSV import to finished books and to the Want to read / In progress lists. */
  onCsvImported?: (books: BookEntry[], shelfRows: NormalizedCsvRow[]) => { queued: number; reading: number };
  className?: string;
}

export const DataPortabilityToolbar: React.FC<DataPortabilityToolbarProps> = ({
  books,
  goals,
  onDataImported,
  onCsvImported,
  className = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    books: BookEntry[];
    goals: Record<string, MonthlyGoal>;
    fileName: string;
    lists?: Record<string, unknown>;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleExport = () => {
    exportPagePaceData(books, goals);
    setSuccessToast(`Exported ${books.length} books plus In progress, Want to read and Dropped lists.`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = validateAndParseImport(content);

      if (!result.valid || !result.data) {
        setErrorMessage(result.error || 'Failed to parse file.');
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      // Valid structure found: open confirmation modal
      setPendingImport({
        books: result.data.books,
        goals: result.data.goals,
        fileName: file.name,
        ...(result.data.lists ? { lists: result.data.lists } : {}),
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      setErrorMessage('Error reading file from disk.');
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;

    // Apply import
    onDataImported({
      books: pendingImport.books,
      goals: pendingImport.goals,
    });

    const restored = restoreLists(pendingImport.lists);
    setSuccessToast(restored ? `Imported ${pendingImport.books.length} books plus In progress, Want to read and Dropped lists. Refreshing…` : `Successfully imported ${pendingImport.books.length} books!`);
    setPendingImport(null);
    // Reading lists are loaded on start; reload after the account sync has had time to save.
    if (restored) setTimeout(() => window.location.reload(), 2500);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  return (
    <div className={`flex items-center gap-2 flex-wrap ${className}`}>
      {/* Hidden JSON File Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Export Data Button */}
      <button
        type="button"
        onClick={handleExport}
        className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-card hover:bg-secondary text-foreground border border-border hover:border-input text-xs font-semibold transition-all shadow-sm active:scale-95"
        title="Download your complete reading history as JSON"
      >
        <Download className="w-3.5 h-3.5 text-primary" />
        <span>Export Data</span>
      </button>

      {/* Import JSON Button */}
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-card hover:bg-secondary text-foreground border border-border hover:border-input text-xs font-semibold transition-all shadow-sm active:scale-95"
        title="Import reading history from a PagePace JSON backup"
      >
        <Upload className="w-3.5 h-3.5 text-emerald-400" />
        <span>Import JSON</span>
      </button>

      {/* Import CSV Button */}
      <button
        type="button"
        onClick={() => setIsCsvModalOpen(true)}
        className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-card hover:bg-secondary text-foreground border border-border hover:border-input text-xs font-semibold transition-all shadow-sm active:scale-95"
        title="Import books from Goodreads CSV or custom spreadsheet"
      >
        <FileSpreadsheet className="w-3.5 h-3.5 text-sky-400" />
        <span>Import CSV</span>
      </button>

      {/* CSV Import Modal */}
      <CsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        existingBooks={books}
        onImportComplete={(updatedBooks, shelfRows) => {
          const added = onCsvImported ? onCsvImported(updatedBooks, shelfRows) : (onDataImported({ books: updatedBooks, goals }), { queued: 0, reading: 0 });
          const extra = [added.queued > 0 ? `${added.queued} added to Want to read` : '', added.reading > 0 ? `${added.reading} added to In progress` : ''].filter(Boolean).join(', ');
          setSuccessToast(extra ? `CSV imported: ${extra}.` : `Successfully imported books from CSV!`);
          setTimeout(() => setSuccessToast(null), 3500);
        }}
      />

      {/* Success Feedback Toast */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 p-3.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-medium shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Error Alert Modal */}
      {errorMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-card border border-rose-500/40 rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="p-2 rounded-xl bg-rose-500/10">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-foreground">Import Failed</h4>
            </div>
            <p className="text-xs sm:text-sm text-foreground-soft leading-relaxed font-sans">
              {errorMessage}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="px-4 py-2 rounded-xl bg-secondary hover:bg-surface-raised text-foreground text-xs font-semibold transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Overwrite Modal for JSON */}
      {pendingImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-card border border-primary/30 rounded-2xl shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 text-primary">
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20">
                  <AlertTriangle className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-foreground">
                    Confirm Data Import
                  </h4>
                  <div className="text-[11px] text-muted-foreground font-mono">
                    {pendingImport.fileName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Warning Message */}
            <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/20 text-xs text-foreground-soft space-y-2">
              <p className="font-semibold text-primary-soft">
                Importing will overwrite your current saved data. Proceed?
              </p>
              <div className="font-mono text-[11px] text-muted-foreground space-y-0.5">
                <div>• New Books: <strong>{pendingImport.books.length}</strong></div>
                <div>• Monthly Goals: <strong>{Object.keys(pendingImport.goals).length}</strong></div>
                {(() => { const l = (pendingImport.lists || {}) as Record<string, unknown>; const n = (k: string) => (Array.isArray(l[k]) ? (l[k] as unknown[]).length : null); const rows: [string, number | null][] = [['In progress', n('pagepace_current_reads')], ['Want to read', n('pagepace_want_to_read_v1')], ['Dropped', n('pagepace_dropped_reads_v1')]]; return pendingImport.lists ? (<>{rows.map(([label, c]) => <div key={label}>• {label}: <strong>{c ?? 0}</strong></div>)}<div>• Yearly Goals: <strong>{l['pagepace_yearly_goals_v1'] ? 'included' : 'none'}</strong></div></>) : <div className="text-foreground-subtle">• Older backup: In progress, Want to read and Dropped lists stay unchanged</div>; })()}
                <div>• Current Books to be replaced: <strong>{books.length}</strong></div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-4 py-2 rounded-xl bg-primary hover:bg-primary text-primary-foreground text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Proceed & Overwrite
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

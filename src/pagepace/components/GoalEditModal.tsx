import React, { useEffect, useState } from 'react';
import { MonthlyGoal } from '../types/book';
import { formatMonthLabel } from '../utils/goalUtils';
import { StorageBadge } from './StorageBadge';
import { Button } from '@/components/ui/button';
import {
  Target,
  BookOpen,
  Layers,
  Sparkles,
  X,
  Check,
  RotateCcw,
} from 'lucide-react';

interface GoalEditModalProps {
  goal: MonthlyGoal;
  monthKey: string;
  onSave: (updatedGoal: MonthlyGoal) => void;
  onClose: () => void;
}

export const GoalEditModal: React.FC<GoalEditModalProps> = ({
  goal,
  monthKey,
  onSave,
  onClose,
}) => {
  const [targetType, setTargetType] = useState<'books' | 'pages' | 'both'>(goal.targetType);
  const [targetBooks, setTargetBooks] = useState<string>(String(goal.targetBooks || 3));
  const [targetPages, setTargetPages] = useState<string>(String(goal.targetPages || 1000));
  const [intention, setIntention] = useState<string>(goal.intention || '');

  const bookPresets = [1, 2, 3, 4, 5, 6, 8];
  const pagePresets = [300, 500, 800, 1000, 1200, 1500, 2000];
  const booksValid = targetBooks.trim() !== '' && Number.isInteger(Number(targetBooks)) && Number(targetBooks) >= 1 && Number(targetBooks) <= 50;
  const pagesValid = targetPages.trim() !== '' && Number.isInteger(Number(targetPages)) && Number(targetPages) >= 50 && Number(targetPages) <= 20000 && Number(targetPages) % 50 === 0;
  const canSave = (targetType === 'pages' || booksValid) && (targetType === 'books' || pagesValid);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSave({
      monthKey,
      targetType,
      targetBooks: booksValid ? Number(targetBooks) : goal.targetBooks,
      targetPages: pagesValid ? Number(targetPages) : goal.targetPages,
      intention: intention.trim(),
    });
  };

  return (
    <div className="dark fixed inset-0 z-[70] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="monthly-goal-title" onClick={(event) => event.stopPropagation()} className="paper-modal relative w-full max-w-lg bg-card text-card-foreground border border-border rounded-2xl shadow-2xl p-6 sm:p-7 space-y-6 overflow-hidden max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-primary font-semibold">
              <Target className="w-4 h-4" />
              Monthly Reading Goal
            </div>
            <h3 id="monthly-goal-title" className="text-xl font-serif font-bold text-foreground">
              Set Your Goal for {formatMonthLabel(monthKey)}
            </h3>
            <p className="text-xs text-muted-foreground">
              Customize your monthly target to fit your current reading pace and schedule.
            </p>
          </div>
          <Button variant="ghost"
            type="button"
            onClick={onClose}
            aria-label="Close goal editor"
            className="p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="text-[11px] text-muted-foreground">
          <StorageBadge />
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Target Metric Segmented Selector */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground-soft">
              Goal Measurement Focus
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-background rounded-xl border border-border">
              <Button variant="ghost"
                type="button"
                onClick={() => setTargetType('books')}
                className={`min-w-0 py-2 px-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  targetType === 'books'
                    ? 'bg-secondary text-foreground shadow-sm border border-input'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-primary" />
                Books
              </Button>
              <Button variant="ghost"
                type="button"
                onClick={() => setTargetType('pages')}
                className={`min-w-0 py-2 px-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  targetType === 'pages'
                    ? 'bg-secondary text-foreground shadow-sm border border-input'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-primary" />
                Pages
              </Button>
              <Button variant="ghost"
                type="button"
                onClick={() => setTargetType('both')}
                className={`min-w-0 py-2 px-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  targetType === 'both'
                    ? 'bg-secondary text-foreground shadow-sm border border-input'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Target className="w-3.5 h-3.5 text-primary" />
                Both
              </Button>
            </div>
          </div>

          {/* Book Target Field */}
          {(targetType === 'books' || targetType === 'both') && (
            <div className="p-4 rounded-xl bg-background/70 border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-primary" />
                  Target Finished Books
                </label>
                <span className="font-mono text-sm font-bold text-primary">
                  {targetBooks || '—'} {Number(targetBooks) === 1 ? 'book' : 'books'}
                </span>
              </div>
              <input
                aria-label="Target finished books"
                type="number"
                required
                min={1}
                max={50}
                value={targetBooks}
                onChange={(e) => setTargetBooks(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-card border border-border text-foreground font-mono text-sm focus:outline-none focus:border-primary/50"
              />
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-foreground-subtle mr-1">Presets:</span>
                {bookPresets.map((num) => (
                  <Button variant="ghost"
                    key={num}
                    type="button"
                    onClick={() => setTargetBooks(String(num))}
                    className={`text-xs px-2.5 py-1 rounded-md font-mono transition-colors ${
                      Number(targetBooks) === num
                        ? 'bg-primary/20 text-primary-soft border border-primary/40 font-semibold'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {num}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Pages Target Field */}
          {(targetType === 'pages' || targetType === 'both') && (
            <div className="p-4 rounded-xl bg-background/70 border border-border space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-primary" />
                  Target Pages Read
                </label>
                <span className="font-mono text-sm font-bold text-primary">
                  {targetPages === '' ? '—' : Number(targetPages).toLocaleString()} pages
                </span>
              </div>
              <input
                aria-label="Target pages read"
                type="number"
                required
                min={50}
                max={20000}
                step={50}
                value={targetPages}
                onChange={(e) => setTargetPages(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-card border border-border text-foreground font-mono text-sm focus:outline-none focus:border-primary/50"
              />
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-foreground-subtle mr-1">Presets:</span>
                {pagePresets.map((pg) => (
                  <Button variant="ghost"
                    key={pg}
                    type="button"
                    onClick={() => setTargetPages(String(pg))}
                    className={`text-xs px-2 py-1 rounded-md font-mono transition-colors ${
                      Number(targetPages) === pg
                        ? 'bg-primary/20 text-primary-soft border border-primary/40 font-semibold'
                        : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {pg}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Intention / Theme */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Monthly Intention or Theme (Optional)
            </label>
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="e.g. Savoring cozy autumn fiction, 30 mins each night"
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground placeholder-foreground-subtle text-xs sm:text-sm focus:outline-none focus:border-primary/50"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
            <Button variant="ghost"
              type="button"
              onClick={() => {
                setTargetType('both');
                setTargetBooks('3');
                setTargetPages('1000');
                setIntention('Consistent daily reading & joyful book exploration');
              }}
              className="text-xs text-foreground-subtle hover:text-foreground-soft flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset Defaults
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="ghost"
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!canSave}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary text-primary-foreground font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95"
              >
                <Check className="w-4 h-4" />
                Save Goal
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

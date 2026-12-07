import React from 'react';
import { BookOpen, Check, Edit3, Quote, StickyNote, Trash2 } from 'lucide-react';
import { BookEntry } from '../../types/book';
import { ARCHETYPES } from '../../constants/archetypes';
import { GenreBadge } from '../GenreBadge';
import { ArchetypeIcon } from './ArchetypeIcon';
import { Highlight } from './Highlight';

interface BookCardProps {
  book: BookEntry;
  search: string;
  isSelected: boolean;
  onOpen: () => void;
  onToggleSelect: (e: React.MouseEvent) => void;
  onEdit: () => void;
  onDelete: (e: React.MouseEvent) => void;
  onGenreChange?: (genre: string) => void;
  onShelfClick?: (shelf: string) => void;
  owned?: boolean;
  onToggleOwned?: () => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  search,
  isSelected,
  onOpen,
  onToggleSelect,
  onEdit,
  onDelete,
  onGenreChange,
  onShelfClick,
  owned,
  onToggleOwned,
}) => {
  const arch = ARCHETYPES[book.archetypeId] || ARCHETYPES['steady-cruiser'];
  const firstQuote = book.quotes?.find((q) => q.trim());

  return (
    <div
      onClick={onOpen}
      className={`group p-5 rounded-2xl border transition-all cursor-pointer space-y-3 relative shadow-md ${
        isSelected
          ? 'bg-card border-primary/60 ring-2 ring-primary/40 shadow-xl'
          : 'bg-card/80 border-border hover:border-input hover:bg-card'
      }`}
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleSelect}
            className={`w-5 h-5 rounded-md flex items-center justify-center transition-all shrink-0 ${
              isSelected
                ? 'bg-primary text-primary-foreground ring-2 ring-primary font-bold shadow-sm'
                : 'bg-background/80 border border-input text-transparent hover:border-primary hover:text-muted-foreground'
            }`}
            aria-label={isSelected ? 'Deselect book' : 'Select book'}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </button>
          <span className="font-semibold text-foreground-soft flex items-center gap-1.5">
            <ArchetypeIcon id={book.archetypeId} />
            {arch.shortName}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{book.ppd.toFixed(1)} PPD</span>
          <span aria-hidden="true">·</span>
          <GenreBadge currentGenre={book.genre || 'Unassigned'} onGenreChange={(g) => onGenreChange?.(g)} />
          <span className="px-1.5 py-0.5 rounded-md bg-secondary text-foreground-soft text-[10px]">{({ Physical: '📖', 'E-Reader': '📱', Audiobook: '🎧', Hybrid: '🔀' } as Record<string, string>)[book.format || 'Physical']} {book.format || 'Physical'}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground shrink-0">
          <span className="font-mono text-primary font-bold">★ {book.rating.toFixed(1)}</span>
          <span className="text-[10px] text-foreground-subtle">/ 5.0</span>
        </div>
      </div>

      <div className="flex items-start gap-3.5">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            loading="lazy"
            className="w-12 h-16 object-cover rounded-lg shadow-md border border-border shrink-0 group-hover:scale-105 transition-transform"
          />
        ) : (
          <div className="w-12 h-16 rounded-lg bg-background border border-border flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-foreground-faint" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h4 className="text-base sm:text-lg font-serif font-bold text-foreground group-hover:text-primary-soft transition-colors line-clamp-1">
            <Highlight text={book.title} query={search} />
            {book.rereadDates?.length ? <span className="ml-1.5 align-middle text-[10px] font-mono text-primary-soft border border-primary/30 rounded px-1">×{book.rereadDates.length + 1}</span> : null}
          </h4>
          {book.author && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              by <Highlight text={book.author} query={search} />
            </p>
          )}
          <p className="text-xs font-serif italic text-muted-foreground line-clamp-1 mt-1">“{arch.tagline}”</p>
        </div>
      </div>

      {book.shelves && book.shelves.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {book.shelves.map((s) => (
            <button
              key={s}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShelfClick?.(s);
              }}
              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-500/10 text-sky-300 border border-sky-500/30 hover:bg-sky-500/20"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {book.review && (
        <p className="text-xs text-foreground-soft italic line-clamp-2 pl-2 border-l-2 border-border">"{book.review}"</p>
      )}

      {firstQuote && (
        <p className="text-xs text-primary-soft/90 font-serif italic line-clamp-2 pl-2 border-l-2 border-primary/40 flex gap-1.5">
          <Quote className="w-3 h-3 shrink-0 mt-0.5 text-primary" />
          <span>{firstQuote}</span>
        </p>
      )}

      <div className="pt-2 border-t border-border/80 flex items-center justify-between text-[11px] text-foreground-subtle">
        <span className="flex items-center gap-2">
          <span>
            {book.totalPages} pages · {book.elapsedDays} {book.elapsedDays === 1 ? 'day' : 'days'}
          </span>
          {(book.notes?.trim() || (book.quotes && book.quotes.length > 0)) && (
            <span className="flex items-center gap-1 text-muted-foreground" title="Has notes or quotes">
              <StickyNote className="w-3 h-3" />
              {book.quotes?.length ? `${book.quotes.length} quote${book.quotes.length === 1 ? '' : 's'}` : 'notes'}
            </span>
          )}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-surface-raised text-foreground-soft hover:text-primary-soft text-xs font-medium transition-colors flex items-center gap-1"
            title="Edit details, shelves, notes and quotes"
          >
            <Edit3 className="w-3 h-3 text-primary" />
            <span>Edit</span>
          </button>
          {onToggleOwned && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleOwned(); }}
              aria-pressed={owned}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${owned ? 'bg-primary/20 text-primary-soft border border-primary/40' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
              title={owned ? 'You own this book — tap to remove from My Library' : 'Mark as owned (adds to My Library)'}
            >
              {owned ? '✓ Owned' : 'I own this'}
            </button>
          )}
          <span className="text-primary group-hover:underline font-medium">Certificate →</span>
          <button
            type="button"
            onClick={onDelete}
            className="p-1 rounded-lg text-foreground-faint hover:text-rose-400 transition-colors"
            title="Delete book (undo available)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

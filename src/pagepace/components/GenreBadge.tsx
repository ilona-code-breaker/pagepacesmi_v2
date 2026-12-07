import React, { useState, useEffect, useRef } from 'react';
import { Tag, Check, ChevronDown } from 'lucide-react';
import { MacroGenre, MACRO_GENRES, GENRE_METADATA } from '../utils/genreMapper';

export interface GenreBadgeProps {
  currentGenre: MacroGenre | string;
  onGenreChange: (newGenre: MacroGenre) => void;
  className?: string;
  disabled?: boolean;
}

export const GenreBadge: React.FC<GenreBadgeProps> = ({
  currentGenre,
  onGenreChange,
  className = '',
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Resolve metadata for current genre (handles Unassigned and fallback)
  const meta = GENRE_METADATA[currentGenre as MacroGenre] || GENRE_METADATA['Unassigned'] || Object.values(GENRE_METADATA)[0];
  const isUnassigned = currentGenre === 'Unassigned' || !currentGenre;

  const handleSelect = (genre: MacroGenre, e: React.MouseEvent) => {
    e.stopPropagation();
    if (genre !== currentGenre) {
      onGenreChange(genre);
    }
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Sleek Pill Badge Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium transition-all shadow-sm active:scale-95 ${
          isOpen
            ? 'ring-2 ring-primary/80 bg-card border-input text-foreground'
            : isUnassigned
            ? 'bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary-soft hover:text-primary-soft'
            : 'bg-background/80 hover:bg-card border border-border hover:border-input text-foreground-soft hover:text-foreground'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
        style={{
          borderLeftColor: meta.color,
          borderLeftWidth: '3px',
        }}
        title="Click to reassign genre"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <Tag className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        <span className="text-[11px] shrink-0">{meta.emoji}</span>
        <span className="truncate max-w-[170px] sm:max-w-[210px]">
          {isUnassigned ? 'Unassigned (Assign)' : currentGenre}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-foreground-subtle group-hover:text-foreground-soft transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-primary' : ''
          }`}
        />
      </button>

      {/* Popover Dropdown of all Macro-Genres */}
      {isOpen && (
        <div
          className="absolute left-0 mt-1.5 w-64 sm:w-72 rounded-2xl bg-background/95 border border-border shadow-2xl backdrop-blur-md p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 origin-top-left"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-3 py-1.5 border-b border-border/80 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            <span>Reassign Genre</span>
            <span className="text-primary font-semibold">{MACRO_GENRES.length} Categories</span>
          </div>

          <div className="py-1 max-h-72 overflow-y-auto space-y-0.5 custom-scrollbar">
            {MACRO_GENRES.map((genre) => {
              const isSelected = genre === currentGenre;
              const gMeta = GENRE_METADATA[genre];

              return (
                <button
                  key={genre}
                  type="button"
                  onClick={(e) => handleSelect(genre, e)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs font-mono transition-all ${
                    isSelected
                      ? 'bg-primary/15 text-primary-soft font-semibold ring-1 ring-primary/30'
                      : 'text-foreground-soft hover:text-foreground hover:bg-card/90'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: gMeta.color }}
                    />
                    <span className="text-xs shrink-0">{gMeta.emoji}</span>
                    <span className="truncate font-sans text-xs">{genre}</span>
                  </div>

                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

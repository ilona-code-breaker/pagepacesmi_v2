import { RereadEditor } from './RereadEditor';
import React, { useState } from 'react';
import { BookEntry, ArchetypeDefinition } from '../types/book';
import { ARCHETYPES } from '../constants/archetypes';
import { generateSocialCaptionSnippet } from '../utils/socialCardGenerator';
import { StoryCardCanvas } from './StoryCardCanvas';
import { GenreBadge } from './GenreBadge';
import {
  Calendar,
  Clock,
  Gauge,
  Star,
  Quote,
  Share2,
  Copy,
  Check,
  Sparkles,
  BookOpen,
  ArrowRight,
  Flame,
  Compass,
  Wine,
  Moon,
  Zap,
  Rocket,
  Armchair,
  Info,
  X,
  Trash2,
} from 'lucide-react';

interface CompletionSummaryCardProps {
  book: BookEntry;
  onClose?: () => void;
  onEdit?: (book: BookEntry) => void;
  onDelete?: (id: string) => void;
}

export const CompletionSummaryCard: React.FC<CompletionSummaryCardProps> = ({
  book,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const archetype: ArchetypeDefinition = ARCHETYPES[book.archetypeId] || ARCHETYPES['steady-cruiser'];
  const [activeTab, setActiveTab] = useState<'summary' | 'caption' | 'visualCard'>('summary');
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(book.celebrationMessage || null);
  const [isEnhancedBadge, setIsEnhancedBadge] = useState(Boolean(book.isAiEnhanced));

  const captionSnippet = generateSocialCaptionSnippet(book, archetype);

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(captionSnippet);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleEnhanceWithGemini = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/archetype-celebration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: book.title,
          author: book.author,
          totalPages: book.totalPages,
          elapsedDays: book.elapsedDays,
          ppd: book.ppd,
          archetype: archetype.name,
          rating: book.rating,
          review: book.review,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.message) {
          setAiMessage(data.message);
          if (data.enhanced) {
            setIsEnhancedBadge(true);
          }
        }
      }
    } catch (err) {
      console.error('Failed to enhance with Gemini:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const renderArchetypeIcon = () => {
    switch (book.archetypeId) {
      case 'narrative-comet':
        return <Flame className="w-8 h-8 text-rose-400" />;
      case 'speed-reader':
        return <Zap className="w-8 h-8 text-primary" />;
      case 'momentum-builder':
        return <Rocket className="w-8 h-8 text-emerald-400" />;
      case 'steady-cruiser':
        return <Compass className="w-8 h-8 text-cyan-400" />;
      case 'cozy-lounge-reader':
        return <Armchair className="w-8 h-8 text-blue-400" />;
      case 'book-sommelier':
        return <Wine className="w-8 h-8 text-pink-400" />;
      case 'bedtime-taster':
        return <Moon className="w-8 h-8 text-violet-400" />;
    }
  };

  const getBorderColorClass = () => {
    switch (book.archetypeId) {
      case 'narrative-comet':
        return 'border-rose-500/30 shadow-rose-500/10';
      case 'speed-reader':
        return 'border-primary/30 shadow-primary/10';
      case 'momentum-builder':
        return 'border-emerald-500/30 shadow-emerald-500/10';
      case 'steady-cruiser':
        return 'border-cyan-500/30 shadow-cyan-500/10';
      case 'cozy-lounge-reader':
        return 'border-blue-500/30 shadow-blue-500/10';
      case 'book-sommelier':
        return 'border-pink-500/30 shadow-pink-500/10';
      case 'bedtime-taster':
        return 'border-violet-500/30 shadow-violet-500/10';
    }
  };

  const getPillBadgeStyle = () => {
    switch (book.archetypeId) {
      case 'narrative-comet':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      case 'speed-reader':
        return 'text-primary bg-primary/10 border-primary/30';
      case 'momentum-builder':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'steady-cruiser':
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30';
      case 'cozy-lounge-reader':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
      case 'book-sommelier':
        return 'text-pink-400 bg-pink-500/10 border-pink-500/30';
      case 'bedtime-taster':
        return 'text-violet-400 bg-violet-500/10 border-violet-500/30';
    }
  };

  return (
    <div className={`relative bg-card/95 border ${getBorderColorClass()} shadow-2xl rounded-2xl overflow-hidden backdrop-blur-md`}>
      {/* Top Banner & Header */}
      <div className="relative p-6 sm:p-8 pb-4 border-b border-border">
        {onDelete && (
          <button
            onClick={() => (confirmDelete ? onDelete(book.id) : setConfirmDelete(true))}
            onBlur={() => setConfirmDelete(false)}
            className={`absolute top-3 right-14 sm:top-5 sm:right-16 z-10 p-2 rounded-xl transition-colors flex items-center gap-1 text-xs font-semibold ${confirmDelete ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'text-muted-foreground hover:text-rose-300 hover:bg-rose-500/10'}`}
            title="Delete book"
          >
            <Trash2 className="w-5 h-5" />
            {confirmDelete && <span>Delete?</span>}
          </button>
        )}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-5 sm:right-5 z-10 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            title="Close card"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Quiet Meta Kicker (No Pill Enclosure per Frontend Design Constitution) */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 pr-24 text-xs text-muted-foreground mb-2 tracking-wide font-medium">
          <span className="uppercase text-foreground-subtle">Completion Certificate</span>
          <span aria-hidden="true">·</span>
          <span>Finished {book.finishDate}</span>
          {book.format && (
            <>
              <span aria-hidden="true">·</span>
              <span>{book.format}</span>
            </>
          )}
          {book.genre && (
            <>
              <span aria-hidden="true">·</span>
              <GenreBadge
                currentGenre={book.genre}
                onGenreChange={(newGenre) => {
                  if (onEdit) {
                    onEdit({
                      ...book,
                      genre: newGenre,
                      genres: [newGenre],
                    });
                  }
                }}
              />
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-14 h-20 sm:w-16 sm:h-24 object-cover rounded-xl shadow-lg border border-input/80 shrink-0"
              />
            ) : (
              <div className="w-14 h-20 sm:w-16 sm:h-24 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 text-foreground-subtle">
                <BookOpen className="w-7 h-7 text-foreground-faint" />
              </div>
            )}
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-foreground tracking-tight">
                {book.title}
              </h2>
              {book.author && (
                <p className="text-muted-foreground text-sm mt-0.5">by {book.author}</p>
              )}
              {(book.publisher || book.isbn) && (
                <p className="text-[11px] text-foreground-subtle font-mono mt-1 flex items-center gap-1.5 flex-wrap">
                  {book.publisher && <span>{book.publisher}</span>}
                  {book.publisher && book.isbn && <span>·</span>}
                  {book.isbn && <span>ISBN: {book.isbn}</span>}
                </p>
              )}
            </div>
          </div>

          {/* Archetype Insignia Box */}
          <div className="flex items-center gap-3 bg-background/60 border border-border p-3 rounded-xl sm:self-start">
            <div className="p-2.5 rounded-lg bg-card border border-border">
              {renderArchetypeIcon()}
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                Reading Archetype
              </div>
              <div className="text-base font-bold text-foreground">
                {archetype.name}
              </div>
              <div className="text-xs text-muted-foreground font-mono">
                {archetype.ppdRange}
              </div>
            </div>
          </div>
        </div>

        {/* Archetype Official Tagline */}
        <div className="mt-4 pt-4 border-t border-border/60 flex items-baseline gap-2">
          <span className="text-foreground-subtle font-serif italic text-sm">Verdict:</span>
          <span className="font-serif italic text-foreground font-medium text-sm sm:text-base">
            “{archetype.tagline}”
          </span>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 mt-6 p-1 bg-background/80 rounded-xl border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors ${
              activeTab === 'summary'
                ? 'bg-secondary text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Summary & Celebration
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('caption')}
            className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'caption'
                ? 'bg-secondary text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Story Caption
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('visualCard')}
            className={`flex-1 py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'visualCard'
                ? 'bg-secondary text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Visual Card (PNG)
          </button>
        </div>
      </div>
      {onEdit && <RereadEditor book={book} onChange={(rereadDates) => onEdit({ ...book, rereadDates })} />}

      {/* Main Content Area */}
      <div className="p-6 sm:p-8 space-y-6">
        {activeTab === 'summary' && (
          <>
            {/* 4 Core Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-xl bg-background/60 border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-medium mb-1">
                  <Clock className="w-3.5 h-3.5 text-foreground-subtle" />
                  Elapsed Days
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  {book.elapsedDays}
                </div>
                <div className="text-[11px] text-foreground-subtle mt-0.5">
                  {book.elapsedDays === 1 ? '1 calendar day' : `${book.elapsedDays} total days`}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-background/60 border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-medium mb-1">
                  <Gauge className="w-3.5 h-3.5 text-primary" />
                  Velocity (PPD)
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-primary">
                  {book.ppd.toFixed(1)}
                </div>
                <div className="text-[11px] text-foreground-subtle mt-0.5">Pages Per Day</div>
              </div>

              <div className="p-4 rounded-xl bg-background/60 border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-medium mb-1">
                  <BookOpen className="w-3.5 h-3.5 text-foreground-subtle" />
                  Total Pages
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-foreground">
                  {book.totalPages}
                </div>
                <div className="text-[11px] text-foreground-subtle mt-0.5">Pages Completed</div>
              </div>

              <div className="p-4 rounded-xl bg-background/60 border border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs font-medium mb-1">
                  <Star className="w-3.5 h-3.5 text-primary" />
                  Rating (0.2 Prec.)
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-primary">
                  {book.rating.toFixed(1)}
                </div>
                <div className="text-[11px] text-foreground-subtle mt-0.5">out of 5.0</div>
              </div>
            </div>

            {/* Personalized Archetype Celebration Message */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-background/90 to-card/90 border border-border relative space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{archetype.badgeEmoji}</span>
                  <span className="text-xs font-mono uppercase tracking-wider font-semibold text-foreground-soft">
                    Archetype Celebration & Style Validation
                  </span>
                  {isEnhancedBadge && (
                    <span className="text-[10px] font-mono text-primary border border-primary/30 px-1.5 py-0.5 rounded bg-primary/10">
                      Gemini Muse
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleEnhanceWithGemini}
                  disabled={isAiLoading}
                  className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-soft disabled:opacity-50 transition-colors"
                  title="Generate a bespoke literary celebration via Gemini"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isAiLoading ? 'Crafting Tribute...' : 'Polish with Gemini'}
                </button>
              </div>

              <p className="text-sm sm:text-base text-foreground leading-relaxed font-sans">
                {aiMessage}
              </p>

              <div className="text-xs text-muted-foreground pt-2 border-t border-border/60 italic">
                💡 <strong className="text-foreground-soft not-italic">Philosophy:</strong> {archetype.celebrationPhilosophy}
              </div>
            </div>

            {/* Reader's Review / Opinion Quote */}
            {book.review && (
              <div className="p-4 rounded-xl bg-background/40 border border-border/80 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                  <Quote className="w-3.5 h-3.5 text-foreground-subtle" />
                  Reader Opinion
                </div>
                <p className="text-sm font-serif italic text-foreground-soft leading-relaxed pl-2 border-l-2 border-input">
                  “{book.review}”
                </p>
              </div>
            )}

            {/* Quick Share Action Row */}
            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-foreground-subtle">
                Dates: <span className="text-foreground-soft">{book.startDate}</span> to <span className="text-foreground-soft">{book.finishDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('caption')}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-secondary hover:bg-surface-raised text-foreground transition-colors border border-input"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Get Story Caption
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('visualCard')}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-primary hover:bg-primary text-primary-foreground transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Story Graphic
                </button>
              </div>
            </div>
          </>
        )}

        {/* Tab 2: Shareable Social Card Snippet */}
        {activeTab === 'caption' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Social Card Snippet for Instagram & TikTok
                </h3>
                <p className="text-xs text-muted-foreground">
                  Formatted with hook, emojis, pace breakdown, and BookTok tags.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary text-primary-foreground font-semibold text-xs sm:text-sm transition-all shadow-md active:scale-95"
              >
                {copiedCaption ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Caption</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative">
              <pre className="p-4 sm:p-5 rounded-xl bg-background border border-border text-foreground font-mono text-xs sm:text-sm whitespace-pre-wrap leading-relaxed max-h-[360px] overflow-y-auto selection:bg-primary/30 selection:text-primary-soft">
                {captionSnippet}
              </pre>
            </div>

            <div className="p-3 bg-background/60 rounded-xl border border-border/80 flex items-center justify-between text-xs text-muted-foreground">
              <span>Ready to paste directly into your Instagram Story, Reels, or TikTok video caption!</span>
              <button
                type="button"
                onClick={() => setActiveTab('visualCard')}
                className="text-primary hover:underline flex items-center gap-1 font-medium"
              >
                Need the graphic too? <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Visual Canvas Card Export */}
        {activeTab === 'visualCard' && (
          <div className="space-y-4">
            <div className="text-center sm:text-left">
              <h3 className="text-base font-semibold text-foreground">
                Visual Story Card Generator
              </h3>
              <p className="text-xs text-muted-foreground">
                Export a high-resolution story card (9:16) or square post (1:1) to share on social media.
              </p>
            </div>

            <StoryCardCanvas book={book} archetype={archetype} />
          </div>
        )}
      </div>
    </div>
  );
};

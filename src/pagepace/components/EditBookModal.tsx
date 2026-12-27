import { AlternativeTitleField } from './book-details/AlternativeTitleField';
import { RereadEditor } from './RereadEditor';
import { AudiobookPanel } from './AudiobookPanel';
import type { AudiobookDetails } from '../utils/listeningSessions';
import React, { useState, useEffect } from 'react';
import { BookEntry } from '../types/book';
import {
  calculateElapsedDays,
  calculatePPD,
  getArchetypeByPPD,
  snapToPrecision01,
} from '../utils/calculator';
import { generateArchetypeCelebration } from '../utils/celebrationGenerator';
import { RatingInput } from './RatingInput';
import { VelocityTelemetryBar } from './VelocityTelemetryBar';
import { ARCHETYPES } from '../constants/archetypes';
import { MASTER_GENRES } from '../utils/genreMapper';
import { ShelfPicker } from './book-details/ShelfPicker';
import { QuotesEditor } from './book-details/QuotesEditor';
import {
  X,
  Check,
  Edit3,
  Calendar,
  Layers,
  BookOpen,
  Gauge,
  Sparkles,
  Zap,
  Compass,
  Wine,
  Moon,
  Tag,
} from 'lucide-react';

interface EditBookModalProps {
  book: BookEntry | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedBook: BookEntry) => void;
}

const COMMON_GENRES = MASTER_GENRES;

export const EditBookModal: React.FC<EditBookModalProps> = ({
  book,
  isOpen,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState(book?.title ?? '');
  const [alternativeTitle, setAlternativeTitle] = useState(book?.alternativeTitle ?? '');
  const [author, setAuthor] = useState(book?.author || '');
  const [totalPages, setTotalPages] = useState(book?.totalPages || 350);
  const [startDate, setStartDate] = useState(book?.startDate || '');
  const [finishDate, setFinishDate] = useState(book?.finishDate || '');
  const [genre, setGenre] = useState(book?.genre || 'Fiction');
  const [format, setFormat] = useState(book?.format || 'Physical');
  const [rating, setRating] = useState(book?.rating || 4.0);
  const [review, setReview] = useState(book?.review || '');
  const [coverUrl, setCoverUrl] = useState(book?.coverUrl || '');
  const [shelves, setShelves] = useState<string[]>(book?.shelves || []);
  const [notes, setNotes] = useState(book?.notes || '');
  const [quotes, setQuotes] = useState<string[]>(book?.quotes || []);
  const [rereadDates, setRereadDates] = useState<string[]>(book?.rereadDates || []);
  const [audio, setAudio] = useState<AudiobookDetails>(book ?? {});

  // Reset form when book changes
  useEffect(() => {
    if (book) {
      setTitle(book.title);
      setAlternativeTitle(book.alternativeTitle ?? "");
      setAuthor(book.author || '');
      setTotalPages(book.totalPages || 350);
      setStartDate(book.startDate || '');
      setFinishDate(book.finishDate || '');
      setGenre(book.genre || 'Unassigned');
      setFormat(book.format || 'Physical');
      setRating(book.rating || 4.0);
      setReview(book.review || '');
      setCoverUrl(book.coverUrl || '');
      setShelves(book.shelves || []);
      setNotes(book.notes || '');
      setQuotes(book.quotes || []);
      setRereadDates(book.rereadDates || []);
      setAudio(book);
    }
  }, [book]);

  // Live Recalculations
  const safePages = Math.max(1, totalPages || 1);
  const elapsedDays = calculateElapsedDays(startDate, finishDate);
  const ppd = calculatePPD(safePages, elapsedDays);
  const archetype = getArchetypeByPPD(ppd);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!book || !title.trim()) return;

    const updatedBook: BookEntry = {
      ...book,
      title: title.trim(),
      alternativeTitle: alternativeTitle.trim() || undefined,
      author: author.trim(),
      totalPages: safePages,
      startDate,
      finishDate,
      elapsedDays,
      ppd,
      archetypeId: archetype.id,
      rating: snapToPrecision01(rating),
      genre: genre.trim() || 'Unassigned',
      format,
      review: review.trim(),
      coverUrl: coverUrl.trim() || undefined,
      shelves,
      notes: notes.trim() || undefined,
      quotes: quotes.length ? quotes : undefined,
      rereadDates: rereadDates.length ? rereadDates : undefined,
      narrator: audio.narrator,
      narratorNotes: audio.narratorNotes,
      playbackSpeed: audio.playbackSpeed,
      listeningSessions: audio.listeningSessions,
      celebrationMessage: generateArchetypeCelebration({
        title: title.trim(),
        author: author.trim(),
        totalPages: safePages,
        elapsedDays,
        ppd,
        archetypeId: archetype.id,
        rating: snapToPrecision01(rating),
        review: review.trim(),
      }),
    };

    onSave(updatedBook);
    onClose();
  };

  if (!isOpen || !book) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-3xl shadow-2xl p-5 sm:p-7 flex flex-col max-h-[92vh] overflow-y-auto space-y-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-foreground flex items-center gap-2">
                Edit Book Record
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Update book details, dates, or rating. PPD velocity and archetype will recalculate dynamically.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Velocity & Archetype Telemetry Bar */}
        <VelocityTelemetryBar
          ppd={ppd}
          elapsedDays={elapsedDays}
          totalPages={safePages}
        />

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title and Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-primary" />
                Book Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary/60"
              />
            </div>
          </div>

          <div className="dark"><AlternativeTitleField value={alternativeTitle} onChange={setAlternativeTitle} /></div>
          {/* Pages, Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-primary" />
                Total Pages *
              </label>
              <input
                type="number"
                min={1}
                required
                value={totalPages}
                onChange={(e) => setTotalPages(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground font-mono text-sm focus:outline-none focus:border-primary/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary/60"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                Finish Date
              </label>
              <input
                type="date"
                required
                value={finishDate}
                onChange={(e) => setFinishDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary/60"
              />
            </div>
          </div>

          {/* Genre and Reading Format */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-primary" />
                Genre
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm focus:outline-none focus:border-primary/60"
                >
                  {COMMON_GENRES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                  {!(COMMON_GENRES as readonly string[]).includes(genre) && (
                    <option value={genre}>{genre}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground-soft">Reading Format</label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-background border border-border rounded-xl">
                {(['Physical', 'E-Reader', 'Audiobook', 'Hybrid'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      format === fmt
                        ? 'bg-secondary text-foreground shadow-sm border border-input'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Rating Input with 0.1 Precision */}
          <div className="space-y-1.5 pt-1">
            <RatingInput
              value={rating}
              onChange={setRating}
              label="Star Rating (0.1 Precision)"
            />
          </div>

          <div className="-mx-6 sm:-mx-8 border-t border-border">
            <RereadEditor book={{ ...(book as any), finishDate, rereadDates }} onChange={setRereadDates} />
          </div>

          {format === 'Audiobook' && <AudiobookPanel key={book?.id} value={audio} onChange={(patch) => setAudio((a) => ({ ...a, ...patch }))} />}
          {/* Review / Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground-soft">
              Personal Review / Notes
            </label>
            <textarea
              rows={3}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="What made this read special or memorable?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder-foreground-faint focus:outline-none focus:border-primary/60"
            />
          </div>

          {/* Shelves, private notes and favourite quotes */}
          <ShelfPicker value={shelves} onChange={setShelves} />

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground-soft">Private Reading Notes</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Characters, themes, thoughts to remember..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground text-sm placeholder-foreground-faint focus:outline-none focus:border-primary/60"
            />
          </div>

          <QuotesEditor value={quotes} onChange={setQuotes} />

          {/* Cover Art URL (optional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://covers.openlibrary.org/..."
              className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground-soft text-xs font-mono focus:outline-none focus:border-primary/60"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary text-primary-foreground font-bold text-xs sm:text-sm transition-all shadow-md active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save & Recalculate Velocity</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { Sparkles, RefreshCw, BookmarkPlus, Check, BookOpen, Search, Loader2, Globe, ScanBarcode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BookEntry } from '../types/book';
import { normalizeTitle, selectRecommendations, type Recommendation } from '../utils/recommendations';
import type { QueuedBook } from '../utils/readingQueue';
import { searchBooksUnified, isIsbnQuery, type ApiBookMetadata } from '../services/bookApiService';
import { searchKnowledgeBase, findExactOrBestMatch } from '../data/bookKnowledgeBase';
import { pickBestMetadataMatch, mergeBookMetadata } from '../utils/bookEnrich';
import { BarcodeScannerModal } from './BarcodeScannerModal';

const SECTION = { year: 'Based on your past 12 months', recent: 'Based on your past 3 months' };

function buildPayload(books: BookEntry[], queue: QueuedBook[]) {
  let current: any[] = [];
  try { current = JSON.parse(localStorage.getItem('pagepace_current_reads') || '[]'); } catch {}
  const sorted = [...books].sort((a, b) => (b.finishDate || '').localeCompare(a.finishDate || ''));
  return {
    current: current.map((r) => ({ title: r.title, author: r.author, genre: r.genre })),
    queue: queue.map((book) => ({ title: book.title, author: book.author, genre: book.genre })),
    history: sorted.map((b) => ({ title: b.title, author: b.author, genre: b.genre, rating: b.rating, finishDate: b.finishDate })),
  };
}

export const Recommendations: React.FC<{
  books: BookEntry[];
  queue: QueuedBook[];
  onSave: (book: Recommendation) => void;
  onStartReading?: (book: QueuedBook) => void;
}> = ({ books, queue, onSave, onStartReading }) => {
  const [recs, setRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ApiBookMetadata[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const enrichRecommendation = async (rec: Recommendation): Promise<Recommendation> => {
    const local = findExactOrBestMatch(rec.title);
    const apiResults = await searchBooksUnified(`${rec.title} ${rec.author}`).catch(() => []);
    const best = pickBestMetadataMatch(apiResults, rec.title, rec.author);
    if (best) return mergeBookMetadata(rec, best);
    if (local) {
      return mergeBookMetadata(rec, {
        title: local.title,
        author: local.author,
        totalPages: local.totalPages,
        genre: local.genre,
        source: 'combined',
      });
    }
    return rec;
  };

  const run = async () => {
    setLoading(true); setError('');
    try {
      const payload = buildPayload(books, queue);
      const res = await fetch('/api/recommend-books', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!data.recommendations?.length) setError(data.error || 'No new picks available yet. Try again or add books finished in the past year.');
      const excluded = [...payload.history, ...payload.current, ...payload.queue];
      const fresh = selectRecommendations(data.recommendations || [], excluded);
      if (data.recommendations?.length && !fresh.length) setError('These picks are already in your reading lists. Tap New picks to try again.');
      setRecs(fresh);
      if (fresh.length) {
        const enriched = await Promise.all(fresh.map(enrichRecommendation));
        setRecs(selectRecommendations(enriched, excluded));
      }
    } catch { setError('Could not get recommendations right now.'); }
    setLoading(false);
  };

  const handleSearch = (val: string) => {
    setQuery(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (val.trim().length < 2) {
      setResults([]); setShowDropdown(false); setSearching(false);
      return;
    }
    const local: ApiBookMetadata[] = searchKnowledgeBase(val).map((k) => ({
      title: k.title, author: k.author, totalPages: k.totalPages, genre: k.genre, source: 'combined',
    }));
    setResults(local);
    setShowDropdown(local.length > 0);
    setSearching(true);
    timerRef.current = setTimeout(async () => {
      try {
        const api = await searchBooksUnified(val);
        const merged = [...api];
        for (const loc of local) {
          if (!merged.some((m) => m.title.toLowerCase() === loc.title.toLowerCase())) merged.push(loc);
        }
        setResults(merged);
        setShowDropdown(merged.length > 0);
        if (isIsbnQuery(val) && api[0]) setShowDropdown(true);
      } finally {
        setSearching(false);
      }
    }, 350);
  };

  const isSaved = (title: string) => queue.some((book) => normalizeTitle(book.title) === normalizeTitle(title));

  const toQueued = (b: { title: string; author: string; genre?: string; reason?: string; totalPages?: number; coverUrl?: string; isbn?: string; publisher?: string; publishedYear?: number }): QueuedBook => ({
    id: `rec-${Date.now()}`,
    title: b.title,
    author: b.author,
    genre: b.genre,
    reason: b.reason,
    totalPages: b.totalPages,
    coverUrl: b.coverUrl,
    isbn: b.isbn,
    publisher: b.publisher,
    publishedYear: b.publishedYear,
  });

  return (
    <section className="bound-panel rounded-2xl border border-border bg-card/60 p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="font-serif text-lg text-foreground flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" />What to read next</h3>
        </div>
        <button onClick={run} disabled={loading} className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />{recs.length ? 'New picks' : 'Get picks'}
        </button>
      </div>

      {/* Smart Search to add any book to Want to read or Start reading with full metadata */}
      <div className="relative mb-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => { if (results.length > 0) setShowDropdown(true); }}
            onBlur={() => setTimeout(() => setShowDropdown(false), 220)}
            placeholder="Smart search by title, author, or ISBN…"
            aria-label="Search books to add to Want to read"
            className="w-full pl-8 pr-16 py-2 rounded-xl bg-background/80 border border-border text-xs text-foreground placeholder-foreground-subtle focus:outline-none focus:border-primary/60"
          />
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searching && <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />}
            <button type="button" onClick={() => setScannerOpen(true)} title="Scan barcode" aria-label="Scan barcode in What to read next" className="p-1.5 rounded-lg text-primary hover:bg-primary/10">
              <ScanBarcode className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <BarcodeScannerModal isOpen={scannerOpen} onClose={() => setScannerOpen(false)} onDetected={(isbn) => handleSearch(isbn)} />
        {showDropdown && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl bg-card border border-input shadow-2xl overflow-hidden divide-y divide-border max-h-72 overflow-y-auto">
            <div className="px-3 py-1.5 bg-background text-[10px] font-mono uppercase tracking-wider text-primary flex items-center gap-1.5 sticky top-0 z-10 border-b border-border">
              <Globe className="w-3 h-3" />Google Books &amp; Open Library
            </div>
            {results.map((bk, idx) => {
              const saved = isSaved(bk.title);
              return (
                <div key={`${bk.title}-${bk.author}-${idx}`} onMouseDown={(e) => e.preventDefault()} className="p-2.5 flex items-center justify-between gap-2.5 hover:bg-secondary/80">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {bk.coverUrl ? (
                      <img src={bk.coverUrl} alt={bk.title} className="w-8 h-11 object-cover rounded border border-input shrink-0" />
                    ) : (
                      <div className="w-8 h-11 rounded bg-secondary border border-input flex items-center justify-center text-muted-foreground shrink-0"><BookOpen className="w-3.5 h-3.5" /></div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{bk.title}</p>
                      <p className="text-[11px] text-muted-foreground truncate">by {bk.author}</p>
                      <p className="text-[10px] font-mono text-foreground-subtle">{bk.totalPages} pages · {bk.genre}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="dark h-7 px-2 text-[11px]"
                      disabled={saved}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSave({ title: bk.title, author: bk.author, genre: bk.genre, reason: '', basedOn: 'recent', totalPages: bk.totalPages, coverUrl: bk.coverUrl, isbn: bk.isbn, publisher: bk.publisher, publishedYear: bk.publishedYear });
                        setQuery(''); setResults([]); setShowDropdown(false);
                      }}
                    >
                      {saved ? <><Check className="w-3 h-3" />Saved</> : <><BookmarkPlus className="w-3 h-3" />Want</>}
                    </Button>
                    {onStartReading && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="dark h-7 px-2 text-[11px]"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onStartReading(toQueued(bk));
                          setQuery(''); setResults([]); setShowDropdown(false);
                        }}
                      >
                        <BookOpen className="w-3 h-3" />Read
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-muted-foreground">{error}</p>}
      {(['year', 'recent'] as const).map((g) => {
        const list = recs.filter((r) => r.basedOn === g);
        return (
          <div key={g} className="mt-4">
            <h4 className="text-[11px] uppercase tracking-wide text-primary mb-2">{SECTION[g]}</h4>
            {!list.length && <p className="text-xs text-muted-foreground">{loading ? 'Finding a pick…' : g === 'recent' ? 'No recent pick yet.' : 'No yearly pick yet.'}</p>}
            <ul className="space-y-2">
              {list.map((r, i) => {
                const saved = isSaved(r.title);
                return (
                  <li key={i} className="rounded-xl bg-secondary/60 p-3 flex items-start gap-3">
                    {r.coverUrl ? (
                      <img src={r.coverUrl} alt={r.title} className="w-12 h-[4.5rem] object-cover rounded-md border border-input shrink-0 shadow-sm" />
                    ) : (
                      <div className="w-12 h-[4.5rem] rounded-md bg-card border border-input flex items-center justify-center text-foreground-subtle shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-sm font-semibold text-foreground">{r.title} <span className="font-sans font-normal text-muted-foreground">by {r.author}</span></p>
                      {(r.genre || r.totalPages) && (
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                          {r.totalPages ? `${r.totalPages} pages` : ''}{r.totalPages && r.genre ? ' · ' : ''}{r.genre || ''}
                        </p>
                      )}
                      <p className="text-xs text-foreground-soft mt-1">{r.reason}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <Button variant="secondary" size="sm" className="dark" disabled={saved} onClick={() => onSave(r)}>
                          {saved ? <><Check />Saved</> : <><BookmarkPlus />Want to read</>}
                        </Button>
                        {onStartReading && (
                          <Button variant="outline" size="sm" className="dark" onClick={() => onStartReading(toQueued(r))}>
                            <BookOpen />Start reading
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
};

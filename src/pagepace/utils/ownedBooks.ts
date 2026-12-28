import type { BookEntry } from '../types/book';

export const OWNED_KEY = 'pagepace_owned_books_v1';
export const BOOKCASE_SIZE = 100;

export const OWNED_FORMATS = ['Physical', 'E-Reader', 'Audiobook', 'Hybrid'] as const;
export type OwnedFormat = (typeof OWNED_FORMATS)[number];

export interface OwnedBook {
  id: string;
  title: string;
  alternativeTitle?: string;
  ownedBookId?: string;
  author: string;
  totalPages: number;
  genre?: string;
  coverUrl?: string;
  isbn?: string;
  format?: OwnedFormat;
  /** true/false = set by the user or an imported list; undefined = derived from finished books. */
  markedRead?: boolean;
  addedAt: string; // YYYY-MM-DD
}

export function ownedKey(title: string, author = ''): string {
  const t = title.toLowerCase().replace(/^(the|a|an)\s+/, '').replace(/[^a-z0-9]/g, '');
  return `${t}|${author.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
}

function sameBook(a: BookIdentity, b: BookIdentity) {
  if (a.alternativeTitle || b.alternativeTitle || a.ownedBookId || b.ownedBookId) return isOwnedRead(a, [b]);
  if (a.isbn && b.isbn && a.isbn === b.isbn) return true;
  return ownedKey(a.title, a.author) === ownedKey(b.title, b.author);
}

/** Adds books, skipping ones already owned. Returns the new list and how many were added. */
export function addOwned(list: OwnedBook[], incoming: Omit<OwnedBook, 'id' | 'addedAt'>[], today: string): { list: OwnedBook[]; added: number } {
  const next = [...list];
  let added = 0;
  for (const b of incoming) {
    if (!b.title.trim() || next.some((o) => sameBook(o, b))) continue;
    next.push({ ...b, id: `own-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`, addedAt: today });
    added++;
  }
  return { list: next, added };
}

const baseTitle = (t: string) =>
  t.toLowerCase().replace(/\(.*?\)|\[.*?\]/g, '').split(/[:\u2013\u2014]| - /)[0]
    .replace(/^(the|a|an)\s+/, '').replace(/&/g, 'and').replace(/[^\p{L}\p{N}]/gu, '');
const authorTokens = (a: string) =>
  a.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter((w) => w.length > 1).sort().join(' ');
/** ISBN-10 and ISBN-13 of the same edition compare equal. */
export const isbnKey = (i?: string) => {
  const d = (i ?? '').replace(/[^0-9Xx]/g, '').toUpperCase();
  return d.length === 13 && d.startsWith('978') ? d.slice(3, 12) : d.length === 10 ? d.slice(0, 9) : d;
};

const NUM_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
/** Series volume from "#3", "Volume Three", "Vol. 3", "Book 3" or a trailing "3". */
export const volumeOf = (t: string): number | undefined => {
  const l = t.toLowerCase();
  const m = l.match(/#\s*(\d+(?:\.\d+)?)/) ?? l.match(/\b(?:volume|vol\.?|book|part|tomas|dalis)\s*(\d+|[a-z]+)/) ?? l.match(/\s(\d+)\s*$/);
  if (!m) return undefined;
  const v = NUM_WORDS[m[1]] ?? parseFloat(m[1]);
  return Number.isFinite(v) ? v : undefined;
};
export const coreTitle = (t: string) => baseTitle(t.replace(/\s\d+\s*$/, ''));
const lev = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 3) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
};
/** Equal, or within a small typo distance for longer strings. */
const near = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 5 && lev(a, b) <= (Math.min(a.length, b.length) >= 20 ? 2 : 1));

/** An owned book counts as read when a completed book has the same ISBN, or a near-identical title (subtitles, series tags and small typos ignored), the same volume number when both have one, and a near-identical author. */
export type BookIdentity = Pick<BookEntry, 'title' | 'author' | 'isbn' | 'alternativeTitle' | 'ownedBookId'> & { id?: string };

interface PreparedTitle { core: string; volume?: number }
export interface PreparedBookIdentity {
  source: BookIdentity;
  titles: PreparedTitle[];
  author: string;
  isbn: string;
  primaryCore: string;
}
export interface BookMatchIndex {
  entries: PreparedBookIdentity[];
  byId: Map<string, PreparedBookIdentity[]>;
  byOwnedBookId: Map<string, PreparedBookIdentity[]>;
  byIsbn: Map<string, PreparedBookIdentity[]>;
  byCoreTitle: Map<string, PreparedBookIdentity[]>;
}

const prepareIdentity = (book: BookIdentity): PreparedBookIdentity => ({
  source: book,
  titles: [book.title, book.alternativeTitle].filter((t): t is string => !!t).map((title) => ({ core: coreTitle(title), volume: volumeOf(title) })),
  author: authorTokens(book.author).replace(/ /g, ''),
  isbn: isbnKey(book.isbn),
  primaryCore: coreTitle(book.title),
});

const matchesPrepared = (owned: PreparedBookIdentity, completed: PreparedBookIdentity): boolean => {
  const o = owned.source;
  const c = completed.source;
  if ((o.id && c.ownedBookId === o.id) || (c.id && o.ownedBookId === c.id) || (o.ownedBookId && o.ownedBookId === c.ownedBookId)) return true;
  if (owned.isbn && owned.isbn === completed.isbn) return true;
  if (!owned.titles.some((a) => completed.titles.some((b) =>
    !!a.core && near(a.core, b.core) && !(a.volume !== undefined && b.volume !== undefined && a.volume !== b.volume)
  ))) return false;
  return !o.author || !c.author || near(owned.author, completed.author);
};

export function isOwnedRead(owned: BookIdentity, completed: BookIdentity[]): boolean {
  const prepared = prepareIdentity(owned);
  return completed.some((c) => matchesPrepared(prepared, prepareIdentity(c)));
}

/** Precomputes normalized titles/authors and exact ISBN/title lookups once per shelf. */
export function createBookMatchIndex(completed: BookIdentity[]): BookMatchIndex {
  const index: BookMatchIndex = { entries: [], byId: new Map(), byOwnedBookId: new Map(), byIsbn: new Map(), byCoreTitle: new Map() };
  const add = (map: Map<string, PreparedBookIdentity[]>, key: string, entry: PreparedBookIdentity) => {
    if (!key) return;
    const existing = map.get(key);
    if (existing) existing.push(entry); else map.set(key, [entry]);
  };
  for (const book of completed) {
    const entry = prepareIdentity(book);
    index.entries.push(entry);
    if (book.id) add(index.byId, book.id, entry);
    if (book.ownedBookId) add(index.byOwnedBookId, book.ownedBookId, entry);
    add(index.byIsbn, entry.isbn, entry);
    for (const title of entry.titles) add(index.byCoreTitle, title.core, entry);
  }
  return index;
}

const findPreparedMatch = (ownedBook: BookIdentity, index: BookMatchIndex): PreparedBookIdentity | undefined => {
  const owned = prepareIdentity(ownedBook);
  const source = owned.source;
  const candidates = new Set<PreparedBookIdentity>();
  const add = (entries?: PreparedBookIdentity[]) => entries?.forEach((entry) => candidates.add(entry));
  if (source.id) add(index.byOwnedBookId.get(source.id));
  if (source.ownedBookId) {
    add(index.byId.get(source.ownedBookId));
    add(index.byOwnedBookId.get(source.ownedBookId));
  }
  add(index.byIsbn.get(owned.isbn));
  for (const title of owned.titles) add(index.byCoreTitle.get(title.core));
  for (const candidate of candidates) if (matchesPrepared(owned, candidate)) return candidate;
  // Typo-tolerant fallback keeps the original matching behaviour; expensive normalization
  // has already been done once instead of for every owned/completed pair.
  for (const candidate of index.entries) {
    if (!candidates.has(candidate) && matchesPrepared(owned, candidate)) return candidate;
  }
  return undefined;
};

export function isOwnedReadWithIndex(owned: BookIdentity, index: BookMatchIndex): boolean {
  return !!findPreparedMatch(owned, index);
}

export function findBookWithIndex<T extends BookIdentity>(book: BookIdentity, index: BookMatchIndex): T | undefined {
  return findPreparedMatch(book, index)?.source as T | undefined;
}

export function findOwnedWithIndex(book: BookIdentity, index: BookMatchIndex): OwnedBook | undefined {
  return findBookWithIndex<OwnedBook>(book, index);
}

/** Splits books into bookcases of BOOKCASE_SIZE; always at least one (possibly empty) bookcase. */
export function toBookcases<T>(books: T[], size = BOOKCASE_SIZE): T[][] {
  const cases: T[][] = [];
  for (let i = 0; i < books.length; i += size) cases.push(books.slice(i, i + size));
  return cases.length ? cases : [[]];
}

/** The owned copy matching a completed book, if any. */
export function findOwned(list: OwnedBook[], book: BookIdentity): OwnedBook | undefined {
  return list.find((o) => isOwnedRead(o, [book]));
}

/** Adds the book to owned books, or removes its owned copy if it is already there. */
export function toggleOwned(list: OwnedBook[], book: Omit<OwnedBook, 'id' | 'addedAt'>, today: string): OwnedBook[] {
  const hit = findOwned(list, book);
  return hit ? list.filter((o) => o.id !== hit.id) : addOwned(list, [book], today).list;
}

/** Groups of owned books that look like the same book: near-identical title always required (a shared ISBN alone can be a lookup mistake). */
export function findOwnedDuplicates(list: OwnedBook[]): OwnedBook[][] {
  const used = new Set<string>();
  const groups: OwnedBook[][] = [];
  const prepared = list.map(prepareIdentity);
  list.forEach((a, i) => {
    if (used.has(a.id)) return;
    const pa = prepared[i];
    const g = [a];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (used.has(b.id)) continue;
      const pb = prepared[j];
      if (near(pa.primaryCore, pb.primaryCore) && matchesPrepared(pa, pb) && matchesPrepared(pb, pa)) g.push(b);
    }
    if (g.length > 1) { g.forEach((b) => used.add(b.id)); groups.push(g); }
  });
  return groups;
}

const richness = (b: OwnedBook) => (b.coverUrl ? 2 : 0) + (b.isbn ? 2 : 0) + (b.genre && b.genre !== 'Unassigned' ? 1 : 0) + (b.totalPages ? 1 : 0) + (b.markedRead !== undefined ? 1 : 0);

/** Keeps the most complete copy of each duplicate group, filling its gaps from the others. */
export function removeOwnedDuplicates(list: OwnedBook[]): OwnedBook[] {
  const drop = new Set<string>();
  const keep = new Map<string, OwnedBook>();
  for (const g of findOwnedDuplicates(list)) {
    const [best, ...rest] = [...g].sort((a, b) => richness(b) - richness(a));
    const merged = { ...best };
    for (const r of rest) {
      merged.coverUrl ||= r.coverUrl; merged.isbn ||= r.isbn; merged.totalPages ||= r.totalPages;
      if (!merged.genre || merged.genre === 'Unassigned') merged.genre = r.genre;
      if (merged.markedRead === undefined) merged.markedRead = r.markedRead;
      drop.add(r.id);
    }
    keep.set(best.id, merged);
  }
  return list.filter((b) => !drop.has(b.id)).map((b) => keep.get(b.id) ?? b);
}

/**
 * Two-way sync between Book Corner and the Library.
 * - Owned books marked Read that aren't in the Library are returned as new finished books.
 * - Owned books marked Unread that the Library has finished become Read again.
 * - Library books missing a format take the owned copy's format.
 */
export function syncCornerLibrary(owned: OwnedBook[], library: BookEntry[], makeBook: (o: OwnedBook) => BookEntry) {
  const libraryIndex = createBookMatchIndex(library);
  const ownedIndex = createBookMatchIndex(owned);
  const newBooks = owned.filter((o) => o.markedRead === true && !isOwnedReadWithIndex(o, libraryIndex)).map(makeBook);
  let markedRead = 0;
  const nextOwned: OwnedBook[] = owned.map((o): OwnedBook => {
    if (o.markedRead === false && isOwnedReadWithIndex(o, libraryIndex)) { markedRead++; const { markedRead: _m, ...rest } = o; return rest; }
    return o;
  });
  let formats = 0;
  const nextLibrary = library.map((b) => {
    if (b.format) return b;
    const o = findOwnedWithIndex(b, ownedIndex);
    if (!o?.format) return b;
    formats++;
    return { ...b, format: o.format };
  });
  return { newBooks, nextOwned, nextLibrary: [...newBooks, ...nextLibrary], markedRead, formats };
}

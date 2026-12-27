import { describe, expect, it } from 'vitest';
import { logListeningSession, remainingListeningMinutes } from './listeningSessions';
import type { CurrentRead } from './currentReading';
import { validateAndParseImport } from './dataPortability';
import { mergeImportedRows } from '../hooks/useCsvImport';
import { analyzeAndNormalizeCsv, parseCsvRaw } from './csvParser';
import type { BookEntry } from '../types/book';

const read: CurrentRead = { id: 'audio', title: 'Test audiobook', author: 'Author', startDate: '2026-12-01', totalPages: 300, currentPage: 0, progressUnit: 'audiobook', totalMinutes: 600, currentMinutes: 0 };
const input = { id: 'session', date: '2026-12-27', listeningMinutes: 30, speed: 1.5, notes: 'Chapter 2' };
describe('listening sessions', () => {
  it('30 real minutes at 1.5× advances 45 book minutes and records only the logged day', () => {
    const next = logListeningSession(read, input, input.date);
    expect(next.currentMinutes).toBe(45);
    expect(next.currentPage).toBe(23);
    expect(next.progressDates).toEqual([input.date]);
    expect(next.listeningSessions?.[0]).toMatchObject({ listeningMinutes: 30, startMinutes: 0, endMinutes: 45, notes: 'Chapter 2', speed: 1.5 });
  });
  it('caps at the end and records only time actually used', () => {
    const next = logListeningSession({ ...read, currentMinutes: 590 }, input, input.date);
    expect(next.currentMinutes).toBe(600);
    expect(next.listeningSessions?.[0]?.listeningMinutes).toBeCloseTo(10 / 1.5);
  });
  it('9 hours at 1.5× takes 6 real hours', () => expect(remainingListeningMinutes(540, 0, 1.5)).toBe(360));
  it('rejects invalid duration, speed and dates', () => {
    for (const patch of [{ listeningMinutes: 0 }, { speed: 0 }, { speed: Infinity }, { date: '2026-12-28' }, { date: '2026-02-30' }]) expect(() => logListeningSession(read, { ...input, ...patch }, input.date)).toThrow();
  });
  it('keeps earlier logged dates without moving the last activity backwards', () => {
    const next = logListeningSession({ ...read, lastProgressDate: '2026-12-26', progressDates: ['2026-12-26'] }, { ...input, date: '2026-12-20' }, input.date);
    expect(next.lastProgressDate).toBe('2026-12-26');
    expect(next.progressDates).toEqual(['2026-12-20', '2026-12-26']);
  });
  it('preserves listening records through JSON restore and a CSV merge update', () => {
    const next = logListeningSession(read, input, input.date);
    const book: BookEntry = { ...next, finishDate: input.date, elapsedDays: 27, ppd: 11, archetypeId: 'steady-cruiser', rating: 4, review: '', createdAt: 1, format: 'Audiobook', narrator: 'Narrator', narratorNotes: 'Great voices' };
    const restored = validateAndParseImport(JSON.stringify({ books: [book] })).data?.books[0];
    expect(restored?.listeningSessions).toEqual(next.listeningSessions);
    expect(restored?.narratorNotes).toBe('Great voices');
    const rows = analyzeAndNormalizeCsv(parseCsvRaw('Title,Author,Number of Pages,Date Read,Exclusive Shelf\nTest audiobook,Author,300,2026/12/27,read'), { startDateStrategy: 'infer_date_added', defaultPageCountFallback: 350, importShelfFilter: 'read_only' }).validRows;
    expect(rows).toHaveLength(1);
    expect(mergeImportedRows(rows, [book], 'merge_update')[0]?.listeningSessions).toEqual(next.listeningSessions);
  });
});
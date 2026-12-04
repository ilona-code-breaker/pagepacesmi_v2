import { describe, it, expect } from 'vitest';
import { activeReadingDays, computeStreaks } from '../readingStats';
import { recordProgressDate } from '../currentReading';
import type { BookEntry } from '../../types/book';

const finishedBook = (p: Partial<BookEntry>): BookEntry => ({
  id: 'b1',
  title: 'A Court of Splintered Harmony',
  author: 'Author',
  totalPages: 400,
  startDate: '2026-11-04',
  finishDate: '2026-11-10',
  elapsedDays: 7,
  ppd: 57,
  archetypeId: 'steady-cruiser',
  rating: 5,
  review: '',
  createdAt: 0,
  ...p,
});

describe('true activity-based streaks', () => {
  it('updating an active book started weeks ago counts only today (1-day streak, no retroactive bridge)', () => {
    const extra = activeReadingDays(
      [{ startDate: '2026-11-08', lastProgressDate: '2026-12-04', progressDates: ['2026-12-04'], currentPage: 55 }],
      '2026-12-04',
    );
    expect(extra.size).toBe(1);
    expect(computeStreaks([finishedBook({})], '2026-12-04', extra).current).toBe(1);
  });

  it('legacy active book with only lastProgressDate counts only that single day', () => {
    const extra = activeReadingDays(
      [{ startDate: '2026-11-08', lastProgressDate: '2026-12-04', currentPage: 55 }],
      '2026-12-04',
    );
    expect(extra.size).toBe(1);
    expect(computeStreaks([finishedBook({})], '2026-12-04', extra).current).toBe(1);
  });

  it('logging progress on consecutive days grows the streak day by day', () => {
    const extra = activeReadingDays(
      [{ startDate: '2026-11-08', lastProgressDate: '2026-12-05', progressDates: ['2026-12-04', '2026-12-05'], currentPage: 80 }],
      '2026-12-05',
    );
    expect(computeStreaks([], '2026-12-05', extra).current).toBe(2);
  });

  it('keeps the streak alive when progress was last logged yesterday', () => {
    const extra = activeReadingDays(
      [{ startDate: '2026-11-08', lastProgressDate: '2026-12-04', progressDates: ['2026-12-03', '2026-12-04'], currentPage: 60 }],
      '2026-12-05',
    );
    expect(computeStreaks([], '2026-12-05', extra).current).toBe(2);
  });

  it('resets current streak to 0 after skipping more than a day', () => {
    const extra = activeReadingDays(
      [{ startDate: '2026-11-08', lastProgressDate: '2026-12-01', progressDates: ['2026-12-01'], currentPage: 60 }],
      '2026-12-04',
    );
    expect(computeStreaks([], '2026-12-04', extra).current).toBe(0);
  });

  it('ignores old untouched legacy books without progressDates or lastProgressDate', () => {
    const extra = activeReadingDays([{ startDate: '2021-05-01', currentPage: 40 }], '2026-12-04');
    expect(extra.size).toBe(0);
    expect(computeStreaks([], '2026-12-04', extra).current).toBe(0);
  });

  it('a book with zero progress does not count', () => {
    expect(
      activeReadingDays([{ startDate: '2026-12-04', lastProgressDate: '2026-12-04', progressDates: ['2026-12-04'], currentPage: 0 }], '2026-12-04').size,
    ).toBe(0);
  });

  it('percentage and audiobook reads count only their logged dates when progress > 0', () => {
    expect(
      activeReadingDays([{ startDate: '2026-11-20', lastProgressDate: '2026-12-04', progressDates: ['2026-12-04'], currentPage: 0, progressUnit: 'percent', percentRead: 15 }], '2026-12-04').size,
    ).toBe(1);
    expect(
      activeReadingDays([{ startDate: '2026-11-20', lastProgressDate: '2026-12-04', progressDates: ['2026-12-03', '2026-12-04'], currentPage: 0, progressUnit: 'audiobook', currentMinutes: 30 }], '2026-12-04').size,
    ).toBe(2);
    expect(
      activeReadingDays([{ startDate: '2026-11-20', lastProgressDate: '2026-12-04', progressDates: ['2026-12-04'], currentPage: 0, progressUnit: 'audiobook', currentMinutes: 0 }], '2026-12-04').size,
    ).toBe(0);
  });

  it('finishing an active book with progressDates counts only its actual logged days, not start..finish', () => {
    const finished = finishedBook({
      title: 'Dead Beat',
      startDate: '2026-11-08',
      finishDate: '2026-12-05',
      progressDates: ['2026-12-04', '2026-12-05'],
    });
    expect(computeStreaks([finished], '2026-12-05').current).toBe(2);
  });

  it('recordProgressDate migrates lastProgressDate and deduplicates dates', () => {
    expect(recordProgressDate(undefined, '2026-12-05', '2026-12-04')).toEqual(['2026-12-04', '2026-12-05']);
    expect(recordProgressDate(['2026-12-04'], '2026-12-04')).toEqual(['2026-12-04']);
  });
});

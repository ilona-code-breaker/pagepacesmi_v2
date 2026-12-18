import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BookEntry } from '../types/book';
import { DataPortabilityToolbar } from './DataPortabilityToolbar';

vi.mock('../utils/enrichCsvGenres', () => ({
  enrichCsvGenres: async (books: BookEntry[]) => ({ enrichedBooks: books }),
}));

afterEach(() => { cleanup(); localStorage.clear(); });

const HEADER = 'Title,Author,Number of Pages,Date Read,Date Added,Exclusive Shelf';
const csvFile = (lines: string[]) => new File([[HEADER, ...lines].join('\n')], 'goodreads.csv', { type: 'text/csv' });
const existing = [{ id: 'b-1', title: 'Kept Book', author: 'Me' }] as unknown as BookEntry[];

async function importFile(file: File) {
  const onDataImported = vi.fn();
  const onCsvImported = vi.fn(() => ({ queued: 1, reading: 1 }));
  render(<DataPortabilityToolbar books={existing} goals={{}} onDataImported={onDataImported} onCsvImported={onCsvImported} />);
  fireEvent.click(screen.getByRole('button', { name: /Import CSV/ }));
  const input = document.querySelector('input[type="file"][accept*="csv"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
  const submit = await screen.findByRole('button', { name: /^Import \d+ Books$/ });
  return { submit, onCsvImported, onDataImported };
}

describe('Archive Import CSV button', () => {
  it('sends finished books to the Archive and active shelves to their lists from a mixed file', async () => {
    const { submit, onCsvImported } = await importFile(csvFile([
      'Dune,Frank Herbert,600,2026/01/10,2026/01/01,read',
      'Emma,Jane Austen,400,,2026/02/01,to-read',
      'Ulysses,James Joyce,700,,2026/03/01,currently-reading',
    ]));
    expect(submit.textContent).toContain('Import 3 Books');
    fireEvent.click(submit);
    await waitFor(() => expect(onCsvImported).toHaveBeenCalled());
    const [books, shelfRows] = onCsvImported.mock.calls[0] as unknown as [BookEntry[], { title: string; shelf: string }[]];
    expect(books.map((b) => b.title).sort()).toEqual(['Dune', 'Kept Book']);
    expect(shelfRows.map((r) => [r.title, r.shelf])).toEqual([['Emma', 'to-read'], ['Ulysses', 'currently-reading']]);
  });

  it('imports a file with only active shelves and leaves finished books untouched', async () => {
    const { submit, onCsvImported } = await importFile(csvFile([
      'Emma,Jane Austen,400,,2026/02/01,to-read',
      'Ulysses,James Joyce,700,,2026/03/01,currently-reading',
    ]));
    expect((submit as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Replace/i }));
    fireEvent.click(submit);
    await waitFor(() => expect(onCsvImported).toHaveBeenCalled());
    const [books, shelfRows] = onCsvImported.mock.calls[0] as unknown as [BookEntry[], unknown[]];
    expect(books).toEqual(existing);
    expect(shelfRows).toHaveLength(2);
  });
});

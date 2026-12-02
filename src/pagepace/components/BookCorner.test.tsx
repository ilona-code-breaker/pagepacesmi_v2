import { cleanup, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { OwnedBook } from '../utils/ownedBooks';
import { BookCorner } from './BookCorner';

afterEach(() => { cleanup(); localStorage.clear(); });

const makeOwned = (id: string, title: string, author: string): OwnedBook => ({
  id,
  title,
  author,
  totalPages: 250,
  addedAt: '2026-12-02',
});

describe('BookCorner sorting', () => {
  it('keeps the bookshelf alphabetical while showing the list below in added order', () => {
    const owned: OwnedBook[] = [
      makeOwned('1', 'Zelda', 'Author Z'),
      makeOwned('2', 'Alpha', 'Author A'),
      makeOwned('3', 'Middle', 'Author M'),
    ];
    const { container } = render(<BookCorner owned={owned} onChange={vi.fn()} completed={[]} />);

    const shelfSpines = Array.from(container.querySelectorAll('.bookcase .book-spine')).map((el) => el.getAttribute('aria-label'));
    expect(shelfSpines).toEqual([
      'Alpha by Author A',
      'Middle by Author M',
      'Zelda by Author Z',
    ]);

    const listSection = container.querySelector('section[aria-label="Books I own"]') as HTMLElement;
    const list = within(listSection).getByRole('list');
    const listCheckboxes = within(list).getAllByRole('checkbox').map((el) => el.getAttribute('aria-label'));
    expect(listCheckboxes).toEqual([
      'Select Zelda',
      'Select Alpha',
      'Select Middle',
    ]);
  });
});
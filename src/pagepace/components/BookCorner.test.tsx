import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BookEntry } from '../types/book';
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

  it('requires explicit confirmation before copying finished books into My Library', () => {
    const onChange = vi.fn();
    const completed: BookEntry[] = [{
      id: 'b1',
      title: 'Finished Novel',
      author: 'Jane Author',
      totalPages: 320,
      startDate: '2026-11-01',
      finishDate: '2026-11-05',
      elapsedDays: 5,
      ppd: 64,
      archetypeId: 'steady-cruiser',
      rating: 4.5,
      review: '',
      createdAt: 1762300800000,
    }];

    render(<BookCorner owned={[]} onChange={onChange} completed={completed} />);

    fireEvent.click(screen.getByRole('button', { name: 'Add all my finished books' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Copy all 1 finished book from Archive to My Library\?/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Add all my finished books' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, add all' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toHaveLength(1);
  });
});
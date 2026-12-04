import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchBooksUnified } from './bookApiService';

afterEach(() => vi.unstubAllGlobals());

const failedResponse = { ok: false } as Response;

describe('unified book metadata lookup', () => {
  it('uses the server book search when public browser APIs are unavailable', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(failedResponse)
      .mockResolvedValueOnce(failedResponse)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ results: [{
          title: 'The Way of Kings', author: 'Brandon Sanderson', totalPages: 1007,
          genre: 'Fantasy', coverUrl: 'https://covers.example.com/way-of-kings.jpg', source: 'Google Books API',
        }] }),
      } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const results = await searchBooksUnified('The Way of Kings Brandon Sanderson');
    expect(results[0]).toMatchObject({ title: 'The Way of Kings', totalPages: 1007, source: 'google_books' });
    expect(fetchMock.mock.calls[2]?.[0]).toBe('/api/search-books');
  });

  it('falls back to the server book lookup when searches return no results', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(failedResponse)
      .mockResolvedValueOnce(failedResponse)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ results: [] }) } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ found: true, title: 'Dead Beat', author: 'Jim Butcher', totalPages: 432, genre: 'Fantasy' }),
      } as Response);
    vi.stubGlobal('fetch', fetchMock);

    const results = await searchBooksUnified('Dead Beat Jim Butcher');
    expect(results).toEqual([expect.objectContaining({ title: 'Dead Beat', totalPages: 432 })]);
    expect(fetchMock.mock.calls[3]?.[0]).toBe('/api/book-lookup');
  });
});

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { READING_THEME_KEY, useReadingTheme } from './useReadingTheme';

describe('useReadingTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('uses aged paper by default', () => {
    const { result } = renderHook(() => useReadingTheme());
    expect(result.current.theme).toBe('paper');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('restores the saved night library palette', () => {
    localStorage.setItem(READING_THEME_KEY, '"night"');
    const { result } = renderHook(() => useReadingTheme());
    expect(result.current.theme).toBe('night');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('switches palettes and remembers the choice', () => {
    const { result } = renderHook(() => useReadingTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('night');
    expect(localStorage.getItem(READING_THEME_KEY)).toBe('"night"');
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe('paper');
    expect(localStorage.getItem(READING_THEME_KEY)).toBe('"paper"');
  });
});

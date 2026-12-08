import { useEffect, useState } from 'react';

export type ReadingTheme = 'paper' | 'night';
export const READING_THEME_KEY = 'pagepace_reading_theme_v1';

function savedReadingTheme(): ReadingTheme {
  try {
    return JSON.parse(localStorage.getItem(READING_THEME_KEY) || '"paper"') === 'night' ? 'night' : 'paper';
  } catch {
    return 'paper';
  }
}

/** Applies the chosen reading palette and remembers it with the rest of PagePace's settings. */
export function useReadingTheme() {
  const [theme, setTheme] = useState<ReadingTheme>(savedReadingTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'night');
    document.documentElement.style.colorScheme = theme === 'night' ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'night' ? '#241d18' : '#f3ecdc');
    try {
      localStorage.setItem(READING_THEME_KEY, JSON.stringify(theme));
    } catch {
      // The visual switch still works when browser storage is unavailable.
    }
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((current) => current === 'paper' ? 'night' : 'paper'),
  };
}

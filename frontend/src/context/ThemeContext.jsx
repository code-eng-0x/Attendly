import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'attendly_theme';
const DEFAULT_ACCENT = '#4F46E5';
const MODES = ['light', 'dark'];
const COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      mode: MODES.includes(saved?.mode) ? saved.mode : 'light',
      accent: COLOR_PATTERN.test(saved?.accent || '') ? saved.accent : DEFAULT_ACCENT
    };
  } catch {
    return { mode: 'light', accent: DEFAULT_ACCENT };
  }
}

export function ThemeProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const { mode, accent } = preferences;

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.style.setProperty('--primary', accent);
    root.style.setProperty('--primary-hover', `color-mix(in srgb, ${accent} 88%, #000)`);
    root.style.setProperty('--primary-soft', mode === 'dark'
      ? `color-mix(in srgb, ${accent} 18%, #111a2b)`
      : `color-mix(in srgb, ${accent} 9%, #fff)`);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences, mode, accent]);

  const setMode = useCallback((nextMode) => {
    if (MODES.includes(nextMode)) setPreferences((current) => ({ ...current, mode: nextMode }));
  }, []);

  const setAccent = useCallback((nextAccent) => {
    if (COLOR_PATTERN.test(nextAccent)) setPreferences((current) => ({ ...current, accent: nextAccent }));
  }, []);

  const value = useMemo(() => ({ mode, accent, setMode, setAccent }), [mode, accent, setMode, setAccent]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider.');
  return context;
}

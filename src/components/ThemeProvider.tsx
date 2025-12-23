'use client';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');

  useEffect(() => {
    const stored = (localStorage.getItem('theme') as Theme) || 'system';
    setThemeState(stored);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const resolved = theme === 'system'
      ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme;
    // Update CSS variables so global styles switch immediately
    if (resolved === 'dark') {
      // Base
      root.style.setProperty('--background', '#0b1220');
      root.style.setProperty('--foreground', '#e6edf7');
      // Palette
      root.style.setProperty('--primary', '#8dceff');
      root.style.setProperty('--secondary', '#7de3d1');
      root.style.setProperty('--accent', '#caa6ff');
      root.style.setProperty('--muted', '#9aa5b1');
      // Surfaces
      root.style.setProperty('--surface', '#111928');
      root.style.setProperty('--glass-bg', 'rgba(16, 24, 38, 0.72)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.08)');
      // Patterns
      root.style.setProperty('--dot-color', 'rgba(125, 211, 252, 0.14)');
    } else {
      // Base
      root.style.setProperty('--background', '#ffffff');
      root.style.setProperty('--foreground', '#171717');
      // Palette
      root.style.setProperty('--primary', '#06b6d4');
      root.style.setProperty('--secondary', '#14b8a6');
      root.style.setProperty('--accent', '#a78bfa');
      root.style.setProperty('--muted', '#64748b');
      // Surfaces
      root.style.setProperty('--surface', '#f8fafc');
      root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.70)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.20)');
      // Patterns
      root.style.setProperty('--dot-color', 'rgba(6, 182, 212, 0.15)');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const value = useMemo<ThemeContextValue>(() => ({
    theme,
    setTheme: (t) => setThemeState(t),
    toggle: () => setThemeState(prev => (prev === 'dark' ? 'light' : 'dark')),
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

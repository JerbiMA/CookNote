import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { ThemeMode } from '@/store/useThemeStore';
import { useThemeStore } from '@/store/useThemeStore';

type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  primary: string;
  border: string;
  danger: string;
};

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
};

const palettes: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#fffaf1',
    surface: '#ffffff',
    text: '#263526',
    muted: '#667264',
    primary: '#55764c',
    border: '#e5e2d8',
    danger: '#a63b2d',
  },
  dark: {
    background: '#182019',
    surface: '#242d25',
    text: '#f1f4eb',
    muted: '#b6c0b2',
    primary: '#a5c995',
    border: '#424d43',
    danger: '#ff9c8e',
  },
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((state) => state.mode);
  const toggle = useThemeStore((state) => state.toggle);
  const value = useMemo(() => ({ mode, colors: palettes[mode], toggleTheme: toggle }), [mode, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error('useTheme must be used inside ThemeProvider.');
  return value;
}

import type { NoteletSlimTheme } from 'notelet-slim-rn';

export type ThemeName = 'midnight' | 'paper' | 'forest' | 'sunset';

export const THEMES: Record<ThemeName, NoteletSlimTheme> = {
  midnight: {
    background: '#000000',
    surface: '#1a2027',
    text: '#f2f5f8',
    textMuted: '#8b98a5',
    accent: '#4f8ef7',
    onAccent: '#ffffff',
    border: '#2e3842',
  },
  paper: {
    background: '#d9e2ea',
    surface: '#f7fafc',
    text: '#1b242c',
    textMuted: '#5c6b76',
    accent: '#1aa6d9',
    onAccent: '#ffffff',
    border: '#d5dee6',
  },
  forest: {
    background: '#0d1f14',
    surface: '#163222',
    text: '#eef8f0',
    textMuted: '#9cb8a4',
    accent: '#3dcc6f',
    onAccent: '#06210f',
    border: '#245338',
  },
  sunset: {
    background: '#1a0d0a',
    surface: '#2a1612',
    text: '#fff4ee',
    textMuted: '#d2b2a6',
    accent: '#f07832',
    onAccent: '#ffffff',
    border: '#4a2a22',
  },
};

export const THEME_LABELS: Record<ThemeName, string> = {
  midnight: 'Midnight',
  paper: 'Paper',
  forest: 'Forest',
  sunset: 'Sunset',
};

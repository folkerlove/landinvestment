'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

const THEMES = [
  'default',
  'organic',
  'dopamine',
  'frost',
  'clubroom',
  'motion',
  'midnight-neon',
  'sunset-warm',
  'ocean-breeze',
  'monochrome',
] as const;

export type ThemeName = (typeof THEMES)[number];

interface ThemeInfo {
  name: ThemeName;
  label: string;
  gradient: string;
  description: string;
}

export const THEME_LIST: ThemeInfo[] = [
  { name: 'default', label: '기본', gradient: 'linear-gradient(135deg, #4A90D9, #3DB390)', description: '깔끔하고 신뢰감 있는 기본 테마' },
  { name: 'organic', label: 'Organic', gradient: 'linear-gradient(135deg, #6B7B5E, #D4A5A5)', description: '자연스럽고 따뜻한 어스톤 테마' },
  { name: 'dopamine', label: 'Dopamine', gradient: 'linear-gradient(135deg, #FF6B35, #BFFF00)', description: '대담하고 에너지 넘치는 네온 다크 테마' },
  { name: 'frost', label: 'Frost', gradient: 'linear-gradient(135deg, #4ECDC4, #9B89B3)', description: '서리 낀 유리 효과의 뉴모피즘 테마' },
  { name: 'clubroom', label: 'Clubroom', gradient: 'linear-gradient(135deg, #C9A96E, #0A0A0A)', description: '고급스럽고 시크한 다크 골드 테마' },
  { name: 'motion', label: 'Motion', gradient: 'linear-gradient(135deg, #4A90D9, #E8692D)', description: '생동감 있는 애니메이션 중심 테마' },
  { name: 'midnight-neon', label: 'Midnight Neon', gradient: 'linear-gradient(135deg, #B347EA, #FF2D95)', description: '사이버펑크 느낌의 네온 테마' },
  { name: 'sunset-warm', label: 'Sunset Warm', gradient: 'linear-gradient(135deg, #E07A5F, #F2CC8F)', description: '따뜻한 석양 색감의 포근한 테마' },
  { name: 'ocean-breeze', label: 'Ocean Breeze', gradient: 'linear-gradient(135deg, #0077B6, #48CAE4)', description: '시원한 바다 색감의 청량 테마' },
  { name: 'monochrome', label: 'Monochrome', gradient: 'linear-gradient(135deg, #111111, #666666)', description: '미니멀한 흑백 타이포 테마' },
];

interface ThemeContextValue {
  currentTheme: ThemeName;
  applyTheme: (theme: ThemeName) => void;
  revertTheme: () => void;
  resetTheme: () => void;
  history: ThemeName[];
}

// Provide a safe default so SSR doesn't throw when context is consumed before Provider mounts
const noop = () => {};
const defaultCtx: ThemeContextValue = {
  currentTheme: 'default',
  applyTheme: noop as (t: ThemeName) => void,
  revertTheme: noop,
  resetTheme: noop,
  history: [],
};

const ThemeContext = createContext<ThemeContextValue>(defaultCtx);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('default');
  const [history, setHistory] = useState<ThemeName[]>([]);

  // Initialize from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('app-theme') as ThemeName | null;
    if (saved && THEMES.includes(saved as ThemeName)) {
      setCurrentTheme(saved as ThemeName);
      if (saved === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', saved);
      }
    }
  }, []);

  const applyTheme = useCallback(
    (name: ThemeName) => {
      if (!THEMES.includes(name)) return;

      setHistory((prev) => [...prev, currentTheme]);
      setCurrentTheme(name);

      if (name === 'default') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', name);
      }

      localStorage.setItem('app-theme', name);

      window.dispatchEvent(
        new CustomEvent('themechange', {
          detail: { theme: name, previous: currentTheme },
        }),
      );
    },
    [currentTheme],
  );

  const revertTheme = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setCurrentTheme(prev);

    if (prev === 'default') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', prev);
    }

    localStorage.setItem('app-theme', prev);
  }, [history]);

  const resetTheme = useCallback(() => {
    setHistory([]);
    setCurrentTheme('default');
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem('app-theme');
  }, []);

  return (
    <ThemeContext.Provider value={{ currentTheme, applyTheme, revertTheme, resetTheme, history }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/**
 * VexUI Theme Manager
 *
 * Handles CSS variables, theme switching (dark/light/auto), and reduced motion.
 */

export type ThemeMode = 'dark' | 'light' | 'auto';

export interface ThemeTokens {
  [key: string]: string;
}

export class ThemeManager {
  private currentTheme: ThemeMode = 'auto';
  private mediaQuery: MediaQueryList | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.init();
    }
  }

  private init() {
    this.mediaQuery?.addEventListener('change', () => {
      if (this.currentTheme === 'auto') {
        this.applyTheme();
      }
    });
  }

  public setTheme(theme: ThemeMode) {
    this.currentTheme = theme;
    this.applyTheme();
  }

  public getTheme(): ThemeMode {
    return this.currentTheme;
  }

  private applyTheme() {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const isDark = this.currentTheme === 'dark' || (this.currentTheme === 'auto' && this.mediaQuery?.matches);

    // We toggle a class on html element to allow CSS overrides
    if (isDark) {
      root.classList.add('vex-dark');
      root.classList.remove('vex-light');
    } else {
      root.classList.add('vex-light');
      root.classList.remove('vex-dark');
    }
    
    // Also set data-theme attribute for easier styling
    root.setAttribute('data-vex-theme', isDark ? 'dark' : 'light');
  }

  public setTokens(tokens: ThemeTokens) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    Object.entries(tokens).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }
  
  public isReducedMotion(): boolean {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}

export const themeManager = new ThemeManager();

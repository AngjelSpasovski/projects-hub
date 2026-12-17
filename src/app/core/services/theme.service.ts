import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';

const STORAGE_KEY = 'projects-hub-theme';

/** Uses the operating system's light or dark preference until the visitor picks one. */
export function preferredTheme(): AppTheme {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly themes: AppTheme[] = ['light', 'dark'];
  readonly activeTheme = signal<AppTheme>('light');

  constructor(@Inject(DOCUMENT) private readonly document: Document) {
    const savedTheme = localStorage.getItem(STORAGE_KEY) as AppTheme | null;
    this.applyTheme(savedTheme && this.themes.includes(savedTheme) ? savedTheme : preferredTheme());
  }

  setTheme(theme: AppTheme): void {
    this.applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  private applyTheme(theme: AppTheme): void {
    this.activeTheme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
  }
}

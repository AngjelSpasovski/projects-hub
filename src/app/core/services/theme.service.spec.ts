import { TestBed } from '@angular/core/testing';

import { ThemeService, preferredTheme } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.resetTestingModule();
  });

  it('should follow the system color scheme until a theme is chosen', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.activeTheme()).toBe(preferredTheme());
    expect(document.documentElement.dataset['theme']).toBe(preferredTheme());
    expect(localStorage.getItem('projects-hub-theme')).toBeNull();
  });

  it('should restore a saved valid theme', () => {
    localStorage.setItem('projects-hub-theme', 'dark');

    const service = TestBed.inject(ThemeService);

    expect(service.activeTheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('should ignore a retired or invalid saved theme', () => {
    localStorage.setItem('projects-hub-theme', 'realm');

    const service = TestBed.inject(ThemeService);

    expect(service.activeTheme()).toBe(preferredTheme());
  });

  it('should update the active theme and persist it', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('dark');
    expect(service.activeTheme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('projects-hub-theme')).toBe('dark');

    service.setTheme('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });
});

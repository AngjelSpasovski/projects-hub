import { Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type AppLanguage = 'mk' | 'en';
type LanguageChangeGuard = (language: AppLanguage) => boolean;

const STORAGE_KEY = 'projects-hub-language';

/** Macedonian browsers get Macedonian; everyone else starts in English. */
export function detectBrowserLanguage(languages: readonly string[] = navigator.languages ?? [navigator.language]): AppLanguage {
  return languages.some((language) => language?.toLowerCase().startsWith('mk')) ? 'mk' : 'en';
}

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages: AppLanguage[] = ['mk', 'en'];
  readonly activeLanguage = signal<AppLanguage>('en');
  private readonly guards = new Set<LanguageChangeGuard>();

  constructor(private readonly translate: TranslateService) {
    const savedLanguage = localStorage.getItem(STORAGE_KEY) as AppLanguage | null;
    this.translate.addLangs(this.languages);
    this.setLanguage(savedLanguage && this.languages.includes(savedLanguage) ? savedLanguage : detectBrowserLanguage(), true);
  }

  setLanguage(language: AppLanguage, skipGuards = false): boolean {
    if (!skipGuards && language !== this.activeLanguage()) {
      for (const guard of this.guards) {
        if (!guard(language)) {
          return false;
        }
      }
    }

    this.activeLanguage.set(language);
    this.translate.use(language);
    document.documentElement.lang = language;
    localStorage.setItem(STORAGE_KEY, language);
    return true;
  }

  registerLanguageChangeGuard(guard: LanguageChangeGuard): () => void {
    this.guards.add(guard);
    return () => this.guards.delete(guard);
  }
}

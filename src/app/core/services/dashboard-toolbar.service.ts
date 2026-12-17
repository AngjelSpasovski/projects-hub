import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { LanguageService } from './language.service';
import { ProjectCardViewMode } from '../../shared/ui/project-card/project-card.component';
import { WeatherCondition, weatherConditionFromCode } from '../api/weather-api.service';

const VIEW_MODE_STORAGE_KEY = 'projects-hub-dashboard-view-mode';

/** Free, key-less Open-Meteo forecast for Skopje. */
export const DASHBOARD_WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=41.9981&longitude=21.4254&current=temperature_2m,weather_code&timezone=Europe%2FSkopje';

export interface DashboardWeather {
  city: string;
  conditionKey: string;
  temperature: number;
  icon: string;
}

interface OpenMeteoCurrentResponse {
  current: { temperature_2m: number; weather_code: number };
}

/** Maps a WMO weather code (as returned by Open-Meteo) to a translation key and icon. */
const CONDITION_ICONS: Record<WeatherCondition, string> = {
  sunny: 'pi pi-sun',
  cloudy: 'pi pi-cloud',
  rainy: 'pi pi-cloud-download',
  snowy: 'pi pi-asterisk'
};

export function describeWeatherCode(code: number): Pick<DashboardWeather, 'conditionKey' | 'icon'> {
  const condition = weatherConditionFromCode(code);
  return { conditionKey: `WEATHER.CONDITION.${condition.toUpperCase()}`, icon: CONDITION_ICONS[condition] };
}

@Injectable({ providedIn: 'root' })
export class DashboardToolbarService {
  private readonly languageService = inject(LanguageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  readonly viewMode = signal<ProjectCardViewMode>(this.getInitialViewMode());
  readonly now = signal(new Date());
  /** Live weather; stays null (widget hidden) until the request succeeds. */
  readonly dashboardWeather = signal<DashboardWeather | null>(null);

  readonly clockTime = computed(() =>
    new Intl.DateTimeFormat(this.activeLocale(), {
      hour: '2-digit',
      minute: '2-digit'
    }).format(this.now())
  );

  readonly clockDate = computed(() =>
    new Intl.DateTimeFormat(this.activeLocale(), {
      day: '2-digit',
      month: 'short',
      weekday: 'short'
    }).format(this.now())
  );

  constructor() {
    const timer = window.setInterval(() => this.now.set(new Date()), 1000);
    this.destroyRef.onDestroy(() => window.clearInterval(timer));
    this.loadWeather();
  }

  loadWeather(): void {
    this.http
      .get<OpenMeteoCurrentResponse>(DASHBOARD_WEATHER_URL)
      .pipe(
        map(({ current }) => ({
          city: 'Skopje',
          temperature: Math.round(current.temperature_2m),
          ...describeWeatherCode(current.weather_code)
        })),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (weather) => this.dashboardWeather.set(weather),
        error: () => this.dashboardWeather.set(null)
      });
  }

  setViewMode(viewMode: ProjectCardViewMode): void {
    this.viewMode.set(viewMode);
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
  }

  private getInitialViewMode(): ProjectCardViewMode {
    const savedViewMode = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return savedViewMode === 'big' || savedViewMode === 'list' || savedViewMode === 'detailed' ? savedViewMode : 'big';
  }

  private activeLocale(): string {
    return this.languageService.activeLanguage() === 'mk' ? 'mk-MK' : 'en-US';
  }
}

import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

import {
  WeatherApiService,
  WeatherCity,
  WeatherCondition,
  WeatherLocation
} from '../../../core/api/weather-api.service';
import { AsyncStatePanelComponent } from '../../../shared/ui/async-state-panel/async-state-panel.component';

type WeatherFilter = 'all' | WeatherCondition;
type WeatherLoadState = 'idle' | 'loading' | 'ready' | 'error';
type WeatherSource = 'live' | 'sample';

const LOCATIONS: readonly WeatherLocation[] = [
  { city: 'Skopje', country: 'MK', latitude: 41.9981, longitude: 21.4254 },
  { city: 'Ohrid', country: 'MK', latitude: 41.1172, longitude: 20.8019 },
  { city: 'Bitola', country: 'MK', latitude: 41.0297, longitude: 21.3292 },
  { city: 'Strumica', country: 'MK', latitude: 41.4378, longitude: 22.6427 },
  { city: 'Mavrovo', country: 'MK', latitude: 41.6531, longitude: 20.7367 }
];

/** Bundled fallback shown when the live service cannot be reached. */
export const WEATHER_SAMPLE: WeatherCity[] = [
  {
    city: 'Skopje',
    condition: 'sunny',
    country: 'MK',
    description: 'Clear sky with dry afternoon air.',
    feelsLike: 33,
    forecast: [31, 30, 29, 27],
    humidity: 34,
    pressure: 1017,
    temperature: 31,
    visibility: 10,
    wind: 9
  },
  {
    city: 'Ohrid',
    condition: 'cloudy',
    country: 'MK',
    description: 'Cloud cover over the lake with mild wind.',
    feelsLike: 24,
    forecast: [24, 23, 22, 21],
    humidity: 58,
    pressure: 1014,
    temperature: 24,
    visibility: 8,
    wind: 12
  },
  {
    city: 'Bitola',
    condition: 'rainy',
    country: 'MK',
    description: 'Passing showers with cooler evening air.',
    feelsLike: 20,
    forecast: [21, 20, 19, 18],
    humidity: 71,
    pressure: 1009,
    temperature: 21,
    visibility: 6,
    wind: 16
  },
  {
    city: 'Strumica',
    condition: 'sunny',
    country: 'MK',
    description: 'Warm and bright with low humidity.',
    feelsLike: 30,
    forecast: [29, 28, 27, 25],
    humidity: 39,
    pressure: 1016,
    temperature: 29,
    visibility: 10,
    wind: 8
  },
  {
    city: 'Mavrovo',
    condition: 'cloudy',
    country: 'MK',
    description: 'Mountain clouds with a colder breeze.',
    feelsLike: 16,
    forecast: [18, 17, 15, 14],
    humidity: 64,
    pressure: 1012,
    temperature: 18,
    visibility: 7,
    wind: 18
  }
];

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [AsyncStatePanelComponent, FormsModule, TranslatePipe],
  templateUrl: './weather.component.html',
  styleUrl: './weather.component.scss'
})
export class WeatherComponent {
  private readonly weatherApi = inject(WeatherApiService);

  readonly cities = signal<WeatherCity[]>([]);
  readonly filter = signal<WeatherFilter>('all');
  readonly loadState = signal<WeatherLoadState>('idle');
  readonly lastUpdated = signal<string | null>(null);
  readonly searchTerm = signal('');
  readonly stale = signal(false);
  readonly source = signal<WeatherSource | null>(null);

  private request: Subscription | null = null;

  readonly filteredCities = computed(() => {
    const selectedFilter = this.filter();

    const normalizedSearch = this.searchTerm().trim().toLowerCase();

    return this.cities().filter((city) => {
      const matchesCondition = selectedFilter === 'all' || city.condition === selectedFilter;
      const matchesSearch =
        normalizedSearch.length === 0 ||
        city.city.toLowerCase().includes(normalizedSearch) ||
        city.country.toLowerCase().includes(normalizedSearch);

      return matchesCondition && matchesSearch;
    });
  });

  readonly featuredCity = computed(() => this.filteredCities()[0] ?? null);

  readonly averageTemperature = computed(() => {
    if (this.filteredCities().length === 0) {
      return 0;
    }

    const total = this.filteredCities().reduce((sum, city) => sum + city.temperature, 0);
    return Math.round(total / this.filteredCities().length);
  });

  readonly warmestCity = computed(() =>
    this.filteredCities().reduce<WeatherCity | null>((warmest, city) => {
      if (!warmest || city.temperature > warmest.temperature) {
        return city;
      }

      return warmest;
    }, null)
  );

  readonly averageHumidity = computed(() => {
    if (this.filteredCities().length === 0) {
      return 0;
    }

    const total = this.filteredCities().reduce((sum, city) => sum + city.humidity, 0);
    return Math.round(total / this.filteredCities().length);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
    this.loadWeather();
  }

  loadWeather(): void {
    this.request?.unsubscribe();
    this.loadState.set('loading');

    this.request = this.weatherApi.getCities(LOCATIONS).subscribe({
      next: (cities) => this.showCities(cities, 'live'),
      error: () => this.showCities(WEATHER_SAMPLE, 'sample')
    });
  }

  simulateApiFailure(): void {
    this.request?.unsubscribe();
    this.cities.set([]);
    this.loadState.set('error');
    this.lastUpdated.set(null);
    this.source.set(null);
    this.stale.set(true);
  }

  updateFilter(value: string): void {
    this.filter.set(value as WeatherFilter);
  }

  updateSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  conditionIcon(condition: WeatherCondition): string {
    return {
      sunny: 'pi pi-sun',
      cloudy: 'pi pi-cloud',
      rainy: 'pi pi-cloud-download',
      snowy: 'pi pi-asterisk'
    }[condition];
  }

  trendLabel(city: WeatherCity): string {
    const lastForecast = city.forecast.at(-1) ?? city.temperature;

    if (lastForecast > city.temperature) {
      return 'WEATHER.TREND.WARMING';
    }

    if (lastForecast < city.temperature) {
      return 'WEATHER.TREND.COOLING';
    }

    return 'WEATHER.TREND.STABLE';
  }

  /** Bar width in percent, scaled between the coldest and warmest day so negative temperatures still render. */
  forecastWidth(temperature: number, forecast: readonly number[]): number {
    const min = Math.min(...forecast);
    const max = Math.max(...forecast);
    return max === min ? 100 : Math.round(35 + ((temperature - min) / (max - min)) * 65);
  }

  private showCities(cities: WeatherCity[], source: WeatherSource): void {
    this.cities.set(cities);
    this.source.set(source);
    this.lastUpdated.set(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    this.loadState.set('ready');
    this.stale.set(source === 'sample');
  }
}

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { OPEN_METEO_FORECAST_URL } from '../../../core/api/weather-api.service';
import { WeatherComponent } from './weather.component';

function forecast(temperature: number, weatherCode: number, maxima: number[]) {
  return {
    current: {
      temperature_2m: temperature,
      apparent_temperature: temperature - 2,
      relative_humidity_2m: 60,
      surface_pressure: 1012.4,
      wind_speed_10m: 11.6,
      weather_code: weatherCode,
      visibility: 24000
    },
    daily: { temperature_2m_max: maxima }
  };
}

describe('WeatherComponent', () => {
  let component: WeatherComponent;
  let fixture: ComponentFixture<WeatherComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeatherComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en', fallbackLang: 'en' })
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(WeatherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function pending() {
    return http.expectOne((request) => request.url === OPEN_METEO_FORECAST_URL);
  }

  function failRequest(): void {
    pending().flush('down', { status: 503, statusText: 'Service Unavailable' });
  }

  it('requests all five cities in one call and maps the live response', () => {
    const request = pending();
    expect(component.loadState()).toBe('loading');
    expect(request.request.params.get('latitude')?.split(',').length).toBe(5);

    request.flush([
      forecast(3.6, 3, [5, 6, 4, 2]),
      forecast(1.2, 0, [4, 5, 6, 7]),
      forecast(-1.4, 73, [0, -1, -2, -3]),
      forecast(5.1, 61, [8, 7, 6, 5]),
      forecast(-6.8, 71, [-4, -5, -6, -7])
    ]);

    expect(component.loadState()).toBe('ready');
    expect(component.source()).toBe('live');
    expect(component.stale()).toBeFalse();
    expect(component.cities().map((city) => city.city)).toEqual(['Skopje', 'Ohrid', 'Bitola', 'Strumica', 'Mavrovo']);
    expect(component.cities()[0]).toEqual(
      jasmine.objectContaining({ temperature: 4, condition: 'cloudy', humidity: 60, visibility: 24, wind: 12 })
    );
    expect(component.cities()[2].condition).toBe('snowy');
    expect(component.cities()[3].condition).toBe('rainy');
  });

  it('falls back to bundled sample data when the live service fails', () => {
    failRequest();

    expect(component.loadState()).toBe('ready');
    expect(component.source()).toBe('sample');
    expect(component.stale()).toBeTrue();
    expect(component.cities().length).toBe(5);
    expect(component.lastUpdated()).toBeTruthy();
  });

  describe('with sample data', () => {
    beforeEach(() => failRequest());

    it('filters cities by condition', () => {
      component.updateFilter('sunny');
      expect(component.filteredCities().map((city) => city.city)).toEqual(['Skopje', 'Strumica']);
    });

    it('filters cities by search term', () => {
      component.updateSearchTerm('ohr');
      expect(component.filteredCities().map((city) => city.city)).toEqual(['Ohrid']);

      component.clearSearch();
      expect(component.filteredCities().length).toBe(5);
    });

    it('calculates the average temperature for the filtered list', () => {
      component.updateFilter('sunny');
      expect(component.averageTemperature()).toBe(30);
    });

    it('calculates secondary weather summaries', () => {
      expect(component.warmestCity()?.city).toBe('Skopje');
      expect(component.averageHumidity()).toBe(53);
      expect(component.featuredCity()?.city).toBe('Skopje');
    });

    it('maps forecast trend labels', () => {
      expect(component.trendLabel(component.cities()[0])).toBe('WEATHER.TREND.COOLING');
    });
  });

  it('shows the error state on demand and retries', () => {
    failRequest();
    component.simulateApiFailure();

    expect(component.loadState()).toBe('error');
    expect(component.cities()).toEqual([]);
    expect(component.source()).toBeNull();

    component.loadWeather();
    failRequest();
    expect(component.loadState()).toBe('ready');
  });

  it('scales forecast bars so freezing temperatures still render', () => {
    failRequest();
    expect(component.forecastWidth(-6, [-6, -2, 0])).toBe(35);
    expect(component.forecastWidth(0, [-6, -2, 0])).toBe(100);
    expect(component.forecastWidth(3, [3, 3, 3])).toBe(100);
  });

  it('maps weather conditions to icons', () => {
    failRequest();
    expect(component.conditionIcon('rainy')).toBe('pi pi-cloud-download');
    expect(component.conditionIcon('snowy')).toBe('pi pi-asterisk');
  });
});

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy';

export interface WeatherLocation {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface WeatherCity {
  city: string;
  condition: WeatherCondition;
  country: string;
  /** Plain text or a translation key. */
  description: string;
  feelsLike: number;
  forecast: number[];
  humidity: number;
  pressure: number;
  temperature: number;
  visibility: number;
  wind: number;
}

interface OpenMeteoForecast {
  current: {
    apparent_temperature: number;
    relative_humidity_2m: number;
    surface_pressure: number;
    temperature_2m: number;
    visibility: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily: {
    temperature_2m_max: number[];
  };
}

export const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

/** Maps a WMO weather code (as used by Open-Meteo) to the app's coarse conditions. */
export function weatherConditionFromCode(code: number): WeatherCondition {
  if (code <= 1) return 'sunny';
  if (code <= 48) return 'cloudy';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snowy';
  return 'rainy';
}

/** Current conditions and a short daily forecast from Open-Meteo (free, no API key). */
@Injectable({ providedIn: 'root' })
export class WeatherApiService {
  private readonly http = inject(HttpClient);

  getCities(locations: readonly WeatherLocation[]): Observable<WeatherCity[]> {
    const params = {
      latitude: locations.map((location) => location.latitude).join(','),
      longitude: locations.map((location) => location.longitude).join(','),
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,wind_speed_10m,weather_code,visibility',
      daily: 'temperature_2m_max',
      forecast_days: 4,
      timezone: 'auto'
    };

    return this.http.get<OpenMeteoForecast | OpenMeteoForecast[]>(OPEN_METEO_FORECAST_URL, { params }).pipe(
      // Open-Meteo returns a plain object for one location and an array for several.
      map((response) => (Array.isArray(response) ? response : [response])),
      map((forecasts) => forecasts.map((forecast, index) => toWeatherCity(locations[index], forecast)))
    );
  }
}

function toWeatherCity(location: WeatherLocation, { current, daily }: OpenMeteoForecast): WeatherCity {
  const condition = weatherConditionFromCode(current.weather_code);

  return {
    city: location.city,
    country: location.country,
    condition,
    description: `WEATHER.DESCRIPTION.${condition.toUpperCase()}`,
    temperature: Math.round(current.temperature_2m),
    feelsLike: Math.round(current.apparent_temperature),
    humidity: Math.round(current.relative_humidity_2m),
    pressure: Math.round(current.surface_pressure),
    wind: Math.round(current.wind_speed_10m),
    visibility: Math.round(current.visibility / 1000),
    forecast: daily.temperature_2m_max.map((value) => Math.round(value))
  };
}

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface ExchangeRates {
  /** ECB reference date of the rates, YYYY-MM-DD. */
  date: string;
  /** Units of each currency for 1 EUR. */
  rates: Record<string, number>;
}

interface FrankfurterLatest {
  amount: number;
  base: string;
  date: string;
  rates: Record<string, number>;
}

/** Frankfurter v1 serves the European Central Bank reference rates (free, no API key). */
export const FRANKFURTER_LATEST_URL = 'https://api.frankfurter.dev/v1/latest';

@Injectable({ providedIn: 'root' })
export class ExchangeRatesApiService {
  private readonly http = inject(HttpClient);

  getEuroRates(symbols: readonly string[]): Observable<ExchangeRates> {
    return this.http
      .get<FrankfurterLatest>(FRANKFURTER_LATEST_URL, { params: { base: 'EUR', symbols: symbols.join(',') } })
      .pipe(map(({ date, rates }) => ({ date, rates: { ...rates, EUR: 1 } })));
  }
}

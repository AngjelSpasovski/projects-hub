import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { FRANKFURTER_LATEST_URL } from '../../../core/api/exchange-rates-api.service';
import { CurrencyConverterComponent } from './currency-converter.component';

describe('CurrencyConverterComponent', () => {
  let component: CurrencyConverterComponent;
  let fixture: ComponentFixture<CurrencyConverterComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CurrencyConverterComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en', fallbackLang: 'en' })
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CurrencyConverterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function pending() {
    return http.expectOne((request) => request.url === FRANKFURTER_LATEST_URL);
  }

  function failRequest(): void {
    pending().flush('down', { status: 503, statusText: 'Service Unavailable' });
  }

  it('loads live ECB rates and keeps the denar on its euro peg', () => {
    const request = pending();
    expect(component.loadState()).toBe('loading');
    expect(request.request.params.get('base')).toBe('EUR');
    expect(request.request.params.get('symbols')).toBe('USD,GBP,CHF,JPY');

    request.flush({ amount: 1, base: 'EUR', date: '2026-12-17', rates: { USD: 1.1, GBP: 0.84, CHF: 0.93, JPY: 165.2 } });

    expect(component.loadState()).toBe('ready');
    expect(component.source()).toBe('live');
    expect(component.ratesDate()).toBe('2026-12-17');
    expect(component.stale()).toBeFalse();
    expect(component.rates()).toEqual({ EUR: 1, USD: 1.1, GBP: 0.84, MKD: 61.5, CHF: 0.93, JPY: 165.2 });
  });

  it('falls back to sample rates when the live service fails', () => {
    failRequest();

    expect(component.loadState()).toBe('ready');
    expect(component.source()).toBe('sample');
    expect(component.stale()).toBeTrue();
    expect(component.rates().USD).toBe(1.08);
  });

  it('converts between selected currencies', () => {
    failRequest();
    component.updateAmount('10');
    component.updateFromCurrency('EUR');
    component.updateToCurrency('USD');

    expect(component.convertedAmount()).toBe(10.8);
    expect(component.exchangeRate()).toBe(1.08);
  });

  it('swaps currencies', () => {
    failRequest();
    component.updateFromCurrency('EUR');
    component.updateToCurrency('MKD');
    component.swapCurrencies();

    expect(component.fromCurrency()).toBe('MKD');
    expect(component.toCurrency()).toBe('EUR');
  });

  it('validates amount values', () => {
    failRequest();
    component.updateAmount('0');

    expect(component.amountError()).toBe('CURRENCY_CONVERTER.ERRORS.AMOUNT_POSITIVE');
    expect(component.convertedAmount()).toBe(0);

    component.updateAmount('1000001');
    expect(component.amountError()).toBe('CURRENCY_CONVERTER.ERRORS.AMOUNT_LIMIT');
  });

  it('marks exchange rates as stale', () => {
    failRequest();
    component.markStale();
    expect(component.stale()).toBeTrue();
  });

  it('exposes an error state and retries', () => {
    failRequest();
    component.simulateApiFailure();

    expect(component.loadState()).toBe('error');
    expect(component.stale()).toBeTrue();

    component.loadRates();
    failRequest();
    expect(component.loadState()).toBe('ready');
  });
});

import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { LanguageService, detectBrowserLanguage } from './language.service';

class TranslateServiceStub {
  readonly addLangs = jasmine.createSpy('addLangs');
  readonly use = jasmine.createSpy('use');
}

describe('LanguageService', () => {
  let translateService: TranslateServiceStub;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    translateService = new TranslateServiceStub();

    TestBed.configureTestingModule({
      providers: [{ provide: TranslateService, useValue: translateService }]
    });
  });

  it('should default to the browser language', () => {
    const service = TestBed.inject(LanguageService);
    const expected = detectBrowserLanguage();

    expect(service.activeLanguage()).toBe(expected);
    expect(translateService.addLangs).toHaveBeenCalledOnceWith(['mk', 'en']);
    expect(translateService.use).toHaveBeenCalledWith(expected);
    expect(localStorage.getItem('projects-hub-language')).toBe(expected);
  });

  it('should pick Macedonian only for Macedonian browsers', () => {
    expect(detectBrowserLanguage(['mk-MK', 'en-US'])).toBe('mk');
    expect(detectBrowserLanguage(['en-GB', 'mk'])).toBe('mk');
    expect(detectBrowserLanguage(['de-DE', 'en-US'])).toBe('en');
    expect(detectBrowserLanguage([])).toBe('en');
  });

  it('should restore a saved valid language', () => {
    localStorage.setItem('projects-hub-language', 'en');

    const service = TestBed.inject(LanguageService);

    expect(service.activeLanguage()).toBe('en');
    expect(translateService.use).toHaveBeenCalledWith('en');
  });

  it('should ignore an invalid saved language', () => {
    localStorage.setItem('projects-hub-language', 'de');

    const service = TestBed.inject(LanguageService);

    expect(service.activeLanguage()).toBe(detectBrowserLanguage());
    expect(translateService.use).toHaveBeenCalledWith(detectBrowserLanguage());
  });

  it('should update the active language and persist it', () => {
    localStorage.setItem('projects-hub-language', 'mk');
    const service = TestBed.inject(LanguageService);

    const changed = service.setLanguage('en');

    expect(changed).toBeTrue();
    expect(service.activeLanguage()).toBe('en');
    expect(translateService.use).toHaveBeenCalledWith('en');
    expect(localStorage.getItem('projects-hub-language')).toBe('en');
  });

  it('should allow registered guards to block language changes', () => {
    localStorage.setItem('projects-hub-language', 'mk');
    const service = TestBed.inject(LanguageService);
    const unregister = service.registerLanguageChangeGuard(() => false);

    const changed = service.setLanguage('en');

    expect(changed).toBeFalse();
    expect(service.activeLanguage()).toBe('mk');

    unregister();

    expect(service.setLanguage('en')).toBeTrue();
    expect(service.activeLanguage()).toBe('en');
  });
});

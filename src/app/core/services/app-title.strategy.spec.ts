import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';

import { AppTitleStrategy, formatPageTitle } from './app-title.strategy';

@Component({ template: '' })
class BlankComponent {}

describe('AppTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'admin/dashboard', title: 'All projects', component: BlankComponent },
          { path: 'admin/projects/:id', title: 'Ignored', component: BlankComponent },
          { path: 'welcome', component: BlankComponent }
        ]),
        { provide: TitleStrategy, useClass: AppTitleStrategy }
      ]
    });
  });

  it('formats page titles with the site name', () => {
    expect(formatPageTitle('Weather App')).toBe('Weather App · Projects Hub');
    expect(formatPageTitle(null)).toBe('Projects Hub | Angular portfolio by Angjel Spasovski');
  });

  it('sets route titles and leaves project pages to the project component', async () => {
    const router = TestBed.inject(Router);
    const title = TestBed.inject(Title);

    await router.navigateByUrl('/admin/dashboard');
    expect(title.getTitle()).toBe('All projects · Projects Hub');

    await router.navigateByUrl('/welcome');
    expect(title.getTitle()).toBe('Projects Hub | Angular portfolio by Angjel Spasovski');

    await router.navigateByUrl('/admin/projects/weather');
    expect(title.getTitle()).toBe('Projects Hub | Angular portfolio by Angjel Spasovski');
  });
});

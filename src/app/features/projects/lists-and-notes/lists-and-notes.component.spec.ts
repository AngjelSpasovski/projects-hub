import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { ListsAndNotesComponent } from './lists-and-notes.component';

describe('ListsAndNotesComponent', () => {
  let fixture: ComponentFixture<ListsAndNotesComponent>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ListsAndNotesComponent],
      providers: [provideRouter([]), provideTranslateService({ lang: 'en', fallbackLang: 'en' })]
    }).compileComponents();

    fixture = TestBed.createComponent(ListsAndNotesComponent);
    fixture.detectChanges();
  });

  function tabs(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('[role="tab"]'));
  }

  it('shows the task list first', () => {
    expect(tabs().map((tab) => tab.dataset['tab'])).toEqual(['tasks', 'notes', 'groceries']);
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('app-todo-list')).not.toBeNull();
  });

  it('switches tools and keeps the choice in the url', async () => {
    const router = TestBed.inject(Router);

    tabs()[1].click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('app-sticky-notes')).not.toBeNull();
    expect(router.url).toContain('tab=notes');
  });

  it('moves between tabs with the arrow keys', () => {
    tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();

    expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('app-grocery-list')).not.toBeNull();
  });
});

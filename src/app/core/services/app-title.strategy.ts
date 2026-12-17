import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export const SITE_NAME = 'Projects Hub';

/** Formats page titles as "Page · Projects Hub", matching the titles written by scripts/prepare-pages.mjs. */
export function formatPageTitle(pageTitle?: string | null): string {
  return pageTitle ? `${pageTitle} · ${SITE_NAME}` : `${SITE_NAME} | Angular portfolio by Angjel Spasovski`;
}

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    // Project pages set their own, translated title once the project is known.
    if (snapshot.url.startsWith('/admin/projects/')) {
      return;
    }

    this.title.setTitle(formatPageTitle(this.buildTitle(snapshot)));
  }
}

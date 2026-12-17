import { NgComponentOutlet } from '@angular/common';
import { Component, DestroyRef, ElementRef, Type, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { of, switchMap } from 'rxjs';

import { formatPageTitle } from '../../../core/services/app-title.strategy';
import { PROJECTS } from '../project-registry';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [NgComponentOutlet, RouterLink, TranslatePipe],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent {
  @ViewChild('projectLive') private readonly projectLive?: ElementRef<HTMLElement>;

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly projectId = signal<string | null>(null);
  readonly projectComponent = signal<Type<unknown> | null>(null);
  readonly isComponentLoading = signal(false);

  readonly project = computed(() => {
    const projectId = this.projectId();
    return PROJECTS.find((project) => project.id === projectId);
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((paramMap) => {
      const projectId = paramMap.get('projectId');
      this.projectId.set(projectId);
      void this.loadProjectComponent(projectId);
    });

    // Keep the browser tab title in sync with the project and the active language.
    const title = inject(Title);
    const translate = inject(TranslateService);
    toObservable(this.project)
      .pipe(
        switchMap((project) => (project ? translate.stream(project.titleKey) : of(null))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((projectTitle: string | null) => title.setTitle(formatPageTitle(projectTitle)));
  }

  focusLivePreview(): void {
    const liveElement = this.projectLive?.nativeElement;

    liveElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    liveElement?.focus({ preventScroll: true });
  }

  private async loadProjectComponent(projectId: string | null): Promise<void> {
    this.projectComponent.set(null);

    const project = PROJECTS.find((candidate) => candidate.id === projectId);

    if (!project) {
      this.isComponentLoading.set(false);
      return;
    }

    this.isComponentLoading.set(true);

    try {
      this.projectComponent.set(await project.loadComponent());
    } finally {
      this.isComponentLoading.set(false);
    }
  }
}

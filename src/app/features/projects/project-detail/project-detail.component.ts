import { NgComponentOutlet } from '@angular/common';
import { Component, DestroyRef, ElementRef, Type, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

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

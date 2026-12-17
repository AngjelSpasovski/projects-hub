import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Type, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { map } from 'rxjs';

export interface ProjectTab {
  id: string;
  labelKey: string;
  icon: string;
  component: Type<unknown>;
}

/**
 * Hosts several small tools as tabs of one project page.
 * The active tab is kept in the `tab` query parameter so it can be linked and survives reloads.
 */
@Component({
  selector: 'app-project-tabs',
  standalone: true,
  imports: [NgComponentOutlet, TranslatePipe],
  templateUrl: './project-tabs.component.html',
  styleUrl: './project-tabs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProjectTabsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly tabs = input.required<ProjectTab[]>();
  readonly label = input.required<string>();

  private readonly requestedTab = toSignal(this.route.queryParamMap.pipe(map((params) => params.get('tab'))), {
    initialValue: null
  });
  private readonly selectedTab = signal<string | null>(null);

  readonly activeTab = computed(() => {
    const tabs = this.tabs();
    const wanted = this.selectedTab() ?? this.requestedTab();
    return tabs.find((tab) => tab.id === wanted) ?? tabs[0];
  });

  constructor() {
    effect(() => this.selectedTab.set(this.requestedTab()));
  }

  select(tab: ProjectTab): void {
    this.selectedTab.set(tab.id);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tab.id },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  focusSibling(event: KeyboardEvent, index: number): void {
    const tabs = this.tabs();
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;

    if (!step) {
      return;
    }

    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    this.select(next);
    (event.currentTarget as HTMLElement).parentElement
      ?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)
      ?.focus();
  }
}

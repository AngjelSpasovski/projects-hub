import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';
import { MultiSelect } from 'primeng/multiselect';
import { Select } from 'primeng/select';

import { LanguageService } from '../../core/services/language.service';
import { DashboardToolbarService } from '../../core/services/dashboard-toolbar.service';
import { PortfolioProject } from '../../core/models/project.model';
import { PROJECTS } from '../projects/project-registry';
import { FeaturedProjectsComponent } from '../../shared/ui/featured-projects/featured-projects.component';
import { ProjectCardComponent, ProjectCardViewMode } from '../../shared/ui/project-card/project-card.component';
import { ProjectPreviewDialogComponent } from '../../shared/ui/project-preview-dialog/project-preview-dialog.component';

type DashboardSortMode = 'order' | 'title' | 'category' | 'difficulty' | 'updated';

interface FilterOption {
  label: string;
  value: string;
}

interface TagOption {
  label: string;
  value: string;
}

const DIFFICULTY_ORDER: Record<PortfolioProject['difficulty'], number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FeaturedProjectsComponent, FormsModule, MultiSelect, ProjectCardComponent, ProjectPreviewDialogComponent, Select, TranslatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly languageService = inject(LanguageService);
  private readonly translate = inject(TranslateService);
  private readonly dashboardToolbar = inject(DashboardToolbarService);
  private loadingTimer: number | undefined;

  readonly projects = PROJECTS;
  readonly skeletonCards = Array.from({ length: 5 }, (_, index) => index);
  readonly isCatalogLoading = signal(true);
  readonly searchTerm = signal('');
  readonly selectedCategory = signal('all');
  readonly selectedTags = signal<string[]>([]);
  readonly sortMode = signal<DashboardSortMode>('order');
  readonly viewMode = this.dashboardToolbar.viewMode;
  readonly previewProject = signal<PortfolioProject | null>(null);
  readonly featuredProjects = PROJECTS.filter((project) => project.featured);
  readonly filtersOpen = signal(false);
  readonly activeFilterCount = computed(
    () => (this.selectedCategory() === 'all' ? 0 : 1) + this.selectedTags().length + (this.sortMode() === 'order' ? 0 : 1)
  );
  readonly hasActiveFilters = computed(
    () => this.searchTerm().trim() !== '' || this.selectedCategory() !== 'all' || this.selectedTags().length > 0
  );
  readonly filterOverlayOptions = {
    hideTransitionOptions: '0ms',
    showTransitionOptions: '80ms ease-out'
  };
  readonly now = this.dashboardToolbar.now;
  readonly dashboardWeather = this.dashboardToolbar.dashboardWeather;
  readonly clockTime = this.dashboardToolbar.clockTime;
  readonly clockDate = this.dashboardToolbar.clockDate;

  readonly categoryOptions = computed<FilterOption[]>(() => {
    this.languageService.activeLanguage();

    return [
      { label: this.translateKey('FILTERS.ALL_CATEGORIES'), value: 'all' },
      ...Array.from(new Set(this.projects.map((project) => project.categoryKey)))
        .sort((first, second) => this.translateKey(first).localeCompare(this.translateKey(second)))
        .map((categoryKey) => ({ label: this.translateKey(categoryKey), value: categoryKey }))
    ];
  });

  readonly sortOptions = computed<FilterOption[]>(() => {
    this.languageService.activeLanguage();

    return [
      { label: this.translateKey('FILTERS.SORT_ORDER'), value: 'order' },
      { label: this.translateKey('FILTERS.SORT_TITLE'), value: 'title' },
      { label: this.translateKey('FILTERS.SORT_CATEGORY'), value: 'category' },
      { label: this.translateKey('FILTERS.SORT_DIFFICULTY'), value: 'difficulty' },
      { label: this.translateKey('FILTERS.SORT_UPDATED'), value: 'updated' }
    ];
  });

  readonly tagOptions = computed<TagOption[]>(() =>
    Array.from(new Set(this.projects.flatMap((project) => project.tags)))
      .sort()
      .map((tag) => ({ label: tag, value: tag }))
  );

  readonly filteredProjects = computed(() => {
    this.languageService.activeLanguage();

    const query = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();
    const selectedTags = this.selectedTags();
    const sortMode = this.sortMode();

    return [...this.projects]
      .filter((project) => this.matchesSearch(project, query))
      .filter((project) => category === 'all' || project.categoryKey === category)
      .filter((project) => selectedTags.length === 0 || selectedTags.every((tag) => project.tags.includes(tag)))
      .sort((first, second) => this.compareProjects(first, second, sortMode));
  });

  ngOnInit(): void {
    this.loadingTimer = window.setTimeout(() => this.isCatalogLoading.set(false), 250);
  }

  ngOnDestroy(): void {
    window.clearTimeout(this.loadingTimer);
  }

  setViewMode(viewMode: ProjectCardViewMode): void {
    this.dashboardToolbar.setViewMode(viewMode);
  }

  toggleFilters(): void {
    this.filtersOpen.update((open) => !open);
  }

  updateSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  updateSelectedCategory(value: string): void {
    this.selectedCategory.set(value);
  }

  updateSelectedTags(value: string[]): void {
    this.selectedTags.set(value);
  }

  updateSortMode(value: string): void {
    this.sortMode.set(value as DashboardSortMode);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.selectedCategory.set('all');
    this.selectedTags.set([]);
    this.sortMode.set('order');
  }

  openPreview(project: PortfolioProject): void {
    this.previewProject.set(project);
  }

  closePreview(): void {
    this.previewProject.set(null);
  }

  private matchesSearch(project: PortfolioProject, query: string): boolean {
    if (!query) {
      return true;
    }

    return [
      this.translateKey(project.titleKey),
      this.translateKey(project.summaryKey),
      this.translateKey(project.categoryKey),
      this.translateKey(`PROJECT.DIFFICULTY.${project.difficulty.toUpperCase()}`),
      ...project.tags
    ]
      .join(' ')
      .toLowerCase()
      .includes(query);
  }

  private compareProjects(first: PortfolioProject, second: PortfolioProject, sortMode: DashboardSortMode): number {
    if (sortMode === 'order') {
      return first.order - second.order;
    }

    if (sortMode === 'updated') {
      return second.updatedAt.localeCompare(first.updatedAt);
    }

    if (sortMode === 'difficulty') {
      return DIFFICULTY_ORDER[first.difficulty] - DIFFICULTY_ORDER[second.difficulty];
    }

    if (sortMode === 'category') {
      return this.translateKey(first.categoryKey).localeCompare(this.translateKey(second.categoryKey));
    }

    return this.translateKey(first.titleKey).localeCompare(this.translateKey(second.titleKey));
  }

  private translateKey(key: string): string {
    return String(this.translate.instant(key));
  }

}

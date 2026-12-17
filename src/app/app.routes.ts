import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';

import { AdminShellComponent } from './layout/admin-shell/admin-shell.component';

const MERGED_PROJECT_REDIRECTS: ReadonlyArray<[string, string, string]> = [
  ['todo-list', 'lists-and-notes', 'tasks'],
  ['sticky-notes', 'lists-and-notes', 'notes'],
  ['grocery-list', 'lists-and-notes', 'groceries'],
  ['timer', 'time-tools', 'timer'],
  ['digital-clock', 'time-tools', 'clock']
];

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'welcome'
  },
  {
    path: 'welcome',
    loadComponent: () => import('./features/welcome/intro.component').then((component) => component.IntroComponent)
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        title: 'All projects',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((component) => component.DashboardComponent)
      },
      {
        path: 'documentation',
        title: 'Documentation',
        loadComponent: () =>
          import('./features/documentation/documentation.component').then(
            (component) => component.DocumentationComponent
          )
      },
      {
        path: 'projects/technical-documentation',
        pathMatch: 'full',
        redirectTo: 'documentation'
      },
      // Older links to projects that were merged into tabbed pages.
      ...MERGED_PROJECT_REDIRECTS.map(([oldId, newId, tab]) => ({
        path: `projects/${oldId}`,
        pathMatch: 'full' as const,
        redirectTo: () => inject(Router).createUrlTree(['/admin/projects', newId], { queryParams: { tab } })
      })),
      {
        path: 'projects/:projectId',
        loadComponent: () =>
          import('./features/projects/project-detail/project-detail.component').then(
            (component) => component.ProjectDetailComponent
          )
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'welcome'
  }
];

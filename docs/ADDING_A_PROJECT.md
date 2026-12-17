# Adding a project

Every mini app is a standalone Angular component plus one entry in the project registry. The catalog, sidebar, project page, documentation and tests all pick it up from there.

## 1. Create the component

Put it in `src/app/features/projects/<project-id>/` (kebab-case):

```text
src/app/features/projects/<project-id>/
  <project-id>.component.ts
  <project-id>.component.html
  <project-id>.component.scss
  <project-id>.component.spec.ts
  README.md
```

```ts
import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-project-id',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './project-id.component.html',
  styleUrl: './project-id.component.scss'
})
export class ProjectIdComponent {}
```

Rules:

- Keep the app's state in signals inside its folder. Move code to `core/` or `shared/` only when two or more apps use it.
- Use reactive forms for anything with real validation.
- Call remote services through a service in `src/app/core/api/`. Show loading, empty and error states, and fall back to labelled sample data when the service cannot be reached.
- Use the theme variables from `src/styles.scss` (see [Design tokens](DESIGN_TOKENS.md)), never fixed colours.
- Put every visible text in both translation files (see [Translations](I18N.md)).

## 2. Register it

Add an entry to `src/app/features/projects/project-registry.ts`:

```ts
{
  order: 220,
  id: 'project-id',
  loadComponent: () => import('./project-id/project-id.component').then((m) => m.ProjectIdComponent),
  titleKey: 'PROJECTS.PROJECT_ID.TITLE',
  summaryKey: 'PROJECTS.PROJECT_ID.SUMMARY',
  categoryKey: 'CATEGORIES.UTILITIES',
  tags: ['Angular', 'TypeScript', 'Signals'],
  status: 'ready',
  image: 'assets/project-covers/project-id.svg',
  route: '/admin/projects/project-id',
  createdAt: '2026-12-17',
  updatedAt: '2026-12-17',
  difficulty: 'beginner', // beginner | intermediate | advanced
  layout: 'compact', // compact | wide
  repositoryUrl: `${REPOSITORY_BASE_URL}/project-id`,
  demoUrl: null
}
```

No route is needed: `/admin/projects/:projectId` finds the entry and calls its `loadComponent`, so the app's code is loaded only when someone opens it. Set `featured: true` to show it in the dashboard's featured block (keep that list to four).

To group small related tools on one page, create a wrapper that renders `ProjectTabsComponent` (see `lists-and-notes` or `time-tools`).

## 3. Add the rest

- **Translations**: `PROJECTS.PROJECT_ID.TITLE` and `SUMMARY` in `en.json` and `mk.json`, plus the app's own keys.
- **Documentation**: an entry in `src/app/features/documentation/project-documentation.data.ts` with at least three feature keys.
- **Cover**: `src/assets/project-covers/<project-id>.svg` or `.webp`, 16:10, an illustration rather than a screenshot.
- **README** in the project folder: goal, features, Angular concepts, limitations.

## Definition of done

- Unit tests cover the component's logic, and an e2e test covers its main workflow.
- It works in English and Macedonian, in the light and dark themes, and at 390 px wide.
- It can be used with the keyboard and respects reduced motion.
- These pass:

```bash
npm run build
npm test -- --watch=false
npm run test:e2e
```

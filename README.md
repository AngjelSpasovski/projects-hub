# Projects Hub

**21 interactive Angular apps in one tested, bilingual workspace.**

Projects Hub collects the frontend projects I built while learning, rebuilt as standalone Angular components behind one shared shell: catalog, routing, themes, translations and tests. It is meant to be read as code as much as used as an app.

**[Open the live app](https://angjelspasovski.github.io/projects-hub/)** · [Browse the source](https://github.com/AngjelSpasovski/projects-hub/tree/master/src/app)

![Projects Hub dashboard](docs/screenshots/dashboard-light.png)

## Highlights

- **Modern Angular**: standalone components, signals and `computed` state, the new control flow, lazy-loaded routes and components, typed reactive forms.
- **One registry drives the app**: every project is a single entry in [`project-registry.ts`](src/app/features/projects/project-registry.ts) with its metadata and its own `loadComponent`. The catalog, sidebar, project pages, documentation and tests all read from it.
- **Live data with an honest fallback**: Weather and Currency Converter call free public APIs ([Open-Meteo](https://open-meteo.com/), ECB rates via [Frankfurter](https://frankfurter.dev/)). If a service is down, they show bundled sample data with a visible label.
- **Bilingual**: English and Macedonian with `ngx-translate`. The default follows the browser language, and a unit test fails if a key is missing in either language.
- **Light and dark themes** built on CSS custom properties. The first visit follows the system preference.
- **Tested**: 200+ unit tests (Jasmine/Karma) and 37 end-to-end tests (Playwright). Both run in CI before every deploy to GitHub Pages.
- **Responsive and accessible**: keyboard support across the apps, reduced-motion handling, and layouts that are checked from 390 px phones up to 1920 px screens.

## Featured projects

| Project | What it shows |
| --- | --- |
| [Expense Tracker](https://angjelspasovski.github.io/projects-hub/admin/projects/expense-tracker) | Validated CRUD, filters, Chart.js summary, LocalStorage persistence |
| [Project Planner](https://angjelspasovski.github.io/projects-hub/admin/projects/project-planner) | Kanban lanes with drag and drop, validated creation, contextual details |
| [Client Panel](https://angjelspasovski.github.io/projects-hub/admin/projects/client-panel) | List/detail/create/edit/delete workflow with validation and totals |
| [Chat App](https://angjelspasovski.github.io/projects-hub/admin/projects/chat-app) | Rooms, message timeline, unread counts, offline mode, persisted history |
| [Weather App](https://angjelspasovski.github.io/projects-hub/admin/projects/weather) | `HttpClient` + Open-Meteo for five cities, filters, forecast, fallback |
| [JavaScript Quiz](https://angjelspasovski.github.io/projects-hub/admin/projects/javascript-quiz) | Timed rounds from a randomized question bank, scoring, answer review |

<details>
<summary>All 21 projects</summary>

| Category | Projects |
| --- | --- |
| Games | Tic Tac Toe, Hang Man, JavaScript Quiz, Memory Game, Math 4 Kids |
| Utilities | Calculator, Lists & Notes (tasks, notes, groceries), Expense Tracker, Time Tools (timer, world clock), Project Planner, Dev Logger, Recipe Book, Flashcards, Photo Book, Client Panel, Chat App |
| API | Weather App, Movie Search, REST Countries, Currency Converter, Quotes API |

Each project has its own folder and README under [`src/app/features/projects`](src/app/features/projects).

</details>

| Dark theme | Mobile |
| --- | --- |
| ![Expense Tracker in the dark theme](docs/screenshots/expense-tracker.png) | ![Dashboard on a phone](docs/screenshots/mobile-dashboard.png) |

## Tech stack

Angular 21 · TypeScript · RxJS · PrimeNG · Bootstrap 5 · SCSS · ngx-translate · Chart.js · Jasmine/Karma · Playwright · GitHub Actions · GitHub Pages

## Architecture

```
src/app/
  core/
    api/          HTTP services for the live APIs (Open-Meteo, Frankfurter)
    models/       Shared types such as PortfolioProject
    services/     Theme, language and dashboard state
  layout/         Admin shell: header, sidebar, footer
  shared/ui/      Reusable UI: project card, tabs, brand mark, state panels
  features/
    welcome/      Intro screen
    dashboard/    Catalog with search, filters, sorting and view modes
    documentation/ In-app documentation hub and project status matrix
    projects/     One folder per mini app, plus the registry and the project page
```

How a project page works:

1. The route `/admin/projects/:projectId` loads `ProjectDetailComponent`.
2. It finds the project in `PROJECTS` and calls that entry's `loadComponent()`, so each app's code is downloaded only when it is opened.
3. The component is rendered with `NgComponentOutlet` inside the shared project workspace.

Small related tools share one page through `ProjectTabsComponent`, which keeps the active tab in the `?tab=` query parameter.

## Getting started

Requirements: Node.js 20.19+, 22.12+ or 24+, and npm.

```bash
npm install
npm start            # http://localhost:4200
```

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests (Karma, watch mode) |
| `npm run test:e2e` | End-to-end tests (Playwright, starts its own server) |
| `npm run build` | Production build |
| `npm run build:pages` | Build for GitHub Pages, with the SPA 404 fallback |
| `npm run screenshots` | Refresh the images in `docs/screenshots` |

## Deployment

Every push to `master` runs [`deploy-pages.yml`](.github/workflows/deploy-pages.yml): install, unit tests, Playwright e2e tests, then the GitHub Pages build and deploy. A failing test stops the deploy.

GitHub Pages has no server-side routing, so [`scripts/prepare-pages.mjs`](scripts/prepare-pages.mjs) writes an `index.html` for every route (dashboard, documentation and each project) with its own title, description and Open Graph tags. Shared links therefore return HTTP 200 and show a proper preview. The script also writes `sitemap.xml`, `robots.txt` and the `404.html` fallback.

## Documentation

- [Adding a project](docs/ADDING_A_PROJECT.md)
- [Design tokens](docs/DESIGN_TOKENS.md)
- [Translations](docs/I18N.md)
- The in-app **Documentation** page explains features, architecture and the status of every project.

## Author

**Angjel Spasovski** · [GitHub](https://github.com/AngjelSpasovski)

## License

[MIT](LICENSE)

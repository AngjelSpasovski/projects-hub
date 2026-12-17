# Projects

One folder per mini app, plus the two files that tie them together:

- `project-registry.ts`: metadata and a lazy `loadComponent` for every app. The catalog, sidebar, search, filters, project page and documentation all read from it.
- `project-detail/`: the shared project page. It looks up the entry for `/admin/projects/:projectId` and renders the loaded component.

Some folders are not catalog entries by themselves: `todo-list`, `sticky-notes` and `grocery-list` are tabs of `lists-and-notes`, and `timer` and `digital-clock` are tabs of `time-tools`.

To add an app, follow [`docs/ADDING_A_PROJECT.md`](../../../../docs/ADDING_A_PROJECT.md).

# Lists & Notes

Tasks, sticky notes and a grocery list on one page, one tab each.

- **Tasks** (`../todo-list`): create, edit and delete tasks with validation, priorities and filters.
- **Notes** (`../sticky-notes`): coloured notes with search, pinning and editing.
- **Groceries** (`../grocery-list`): quantities, categories, purchased state and filters.

Each tool keeps its own LocalStorage state. The tabs come from the shared `ProjectTabsComponent`: the active tab is stored in `?tab=` (`tasks`, `notes`, `groceries`) and the arrow keys move between tabs. Old links such as `/admin/projects/sticky-notes` redirect to the matching tab.

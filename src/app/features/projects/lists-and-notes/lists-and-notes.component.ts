import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ProjectTab, ProjectTabsComponent } from '../../../shared/ui/project-tabs/project-tabs.component';
import { GroceryListComponent } from '../grocery-list/grocery-list.component';
import { StickyNotesComponent } from '../sticky-notes/sticky-notes.component';
import { TodoListComponent } from '../todo-list/todo-list.component';

/** Tasks, notes and a grocery list in one place; each tool keeps its own LocalStorage state. */
@Component({
  selector: 'app-lists-and-notes',
  standalone: true,
  imports: [ProjectTabsComponent],
  template: `<app-project-tabs [tabs]="tabs" label="PROJECTS.LISTS_AND_NOTES.TITLE" />`,
  styles: [':host { display: block; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListsAndNotesComponent {
  readonly tabs: ProjectTab[] = [
    { id: 'tasks', labelKey: 'PROJECTS.LISTS_AND_NOTES.TABS.TASKS', icon: 'pi-check-square', component: TodoListComponent },
    { id: 'notes', labelKey: 'PROJECTS.LISTS_AND_NOTES.TABS.NOTES', icon: 'pi-bookmark', component: StickyNotesComponent },
    { id: 'groceries', labelKey: 'PROJECTS.LISTS_AND_NOTES.TABS.GROCERIES', icon: 'pi-shopping-cart', component: GroceryListComponent }
  ];
}

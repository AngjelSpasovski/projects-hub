import { ChangeDetectionStrategy, Component } from '@angular/core';

import { ProjectTab, ProjectTabsComponent } from '../../../shared/ui/project-tabs/project-tabs.component';
import { DigitalClockComponent } from '../digital-clock/digital-clock.component';
import { TimerComponent } from '../timer/timer.component';

/** A countdown timer and a world clock sharing one project page. */
@Component({
  selector: 'app-time-tools',
  standalone: true,
  imports: [ProjectTabsComponent],
  template: `<app-project-tabs [tabs]="tabs" label="PROJECTS.TIME_TOOLS.TITLE" />`,
  styles: [':host { display: block; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TimeToolsComponent {
  readonly tabs: ProjectTab[] = [
    { id: 'timer', labelKey: 'PROJECTS.TIME_TOOLS.TABS.TIMER', icon: 'pi-stopwatch', component: TimerComponent },
    { id: 'clock', labelKey: 'PROJECTS.TIME_TOOLS.TABS.CLOCK', icon: 'pi-clock', component: DigitalClockComponent }
  ];
}

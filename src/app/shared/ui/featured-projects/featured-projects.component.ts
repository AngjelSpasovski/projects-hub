import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { PortfolioProject } from '../../../core/models/project.model';

@Component({
  selector: 'app-featured-projects',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './featured-projects.component.html',
  styleUrl: './featured-projects.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeaturedProjectsComponent {
  readonly projects = input.required<PortfolioProject[]>();
}

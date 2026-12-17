import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { LanguageService } from '../../core/services/language.service';
import { BrandMarkComponent } from '../../shared/ui/brand-mark/brand-mark.component';
import { PROJECTS } from '../projects/project-registry';

/** Landing screen: who made this, what is inside, and one clear way in. */
@Component({
  selector: 'app-intro',
  standalone: true,
  imports: [BrandMarkComponent, RouterLink, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './intro.component.html',
  styleUrl: './intro.component.scss'
})
export class IntroComponent {
  readonly languageService = inject(LanguageService);
  readonly projectCount = PROJECTS.length;
  readonly repositoryUrl = 'https://github.com/AngjelSpasovski/projects-hub';
}

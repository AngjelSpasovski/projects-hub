import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The Projects Hub logo: four tiles for many projects in one hub, one of them
 * rounded and amber for "the next one". Pure SVG, so it stays sharp and tiny.
 */
@Component({
  selector: 'app-brand-mark',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 64 64"
      [attr.width]="size()"
      [attr.height]="size()"
      [class.animated]="animated()"
      aria-hidden="true"
      focusable="false"
    >
      <rect class="tile" x="4" y="4" width="26" height="26" rx="7" />
      <rect class="tile tile-accent" x="34" y="4" width="26" height="26" rx="7" />
      <rect class="tile" x="4" y="34" width="26" height="26" rx="7" />
      <rect class="tile tile-next" x="34" y="34" width="26" height="26" rx="13" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }

    .tile {
      fill: var(--brand-tile, var(--brand-slate));
      transform-box: fill-box;
      transform-origin: center;
    }

    .tile-accent {
      fill: var(--brand-indigo);
    }

    .tile-next {
      fill: var(--brand-amber);
    }

    .animated .tile {
      animation: tile-pop 0.5s cubic-bezier(0.2, 0.8, 0.2, 1.2) both;
    }

    .animated .tile:nth-child(2) {
      animation-delay: 0.12s;
    }

    .animated .tile:nth-child(3) {
      animation-delay: 0.24s;
    }

    .animated .tile:nth-child(4) {
      animation-delay: 0.36s;
    }

    @keyframes tile-pop {
      from {
        opacity: 0;
        transform: scale(0.4);
      }

      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .animated .tile {
        animation: none;
      }
    }
  `
})
export class BrandMarkComponent {
  readonly size = input(32);
  readonly animated = input(false);
}

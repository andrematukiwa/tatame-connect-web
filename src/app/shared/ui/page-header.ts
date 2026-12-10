import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from './icon';

/** Título da página dentro do shell. A navegação e o "Sair" ficam no AppShell e na tela Conta. */
@Component({
  selector: 'tc-page-header',
  imports: [RouterLink, Icon],
  template: `
    <header class="page-header">
      @if (backLink()) {
        <a class="back" [routerLink]="backLink()">
          <tc-icon name="chevron-left" [size]="18" /> {{ backLabel() }}
        </a>
      }
      <div class="row">
        <div>
          <h1>{{ title() }}</h1>
          @if (subtitle()) {
            <p>{{ subtitle() }}</p>
          }
        </div>
        <ng-content />
      </div>
    </header>
  `,
  styles: `
    :host { display: block; }
    .page-header { max-width: 1100px; margin: 0 auto; padding: 1.25rem 1rem 0.25rem; }
    @media (min-width: 768px) { .page-header { padding: 2rem 2rem 0.5rem; } }
    .row { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
    h1 { margin: 0; font-size: 1.5rem; font-weight: 800; }
    @media (min-width: 768px) { h1 { font-size: 1.85rem; } }
    p { margin: 0.25rem 0 0; color: var(--text-2); font-size: 0.95rem; }
    .back { display: inline-flex; align-items: center; gap: 0.2rem; margin: 0 0 0.75rem -0.25rem; padding: 0.25rem;
      color: var(--text-2); text-decoration: none; font-size: 0.9rem; border-radius: var(--r-sm); }
    .back:hover { color: var(--text); }
  `
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly backLink = input<string | null>(null);
  readonly backLabel = input('Voltar');
}

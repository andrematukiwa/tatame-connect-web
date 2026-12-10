import { Component, input, output } from '@angular/core';
import { Icon, IconName } from './icon';

/** Estados de carregando, vazio e erro com o mesmo visual em todas as telas. */
@Component({
  selector: 'tc-state',
  imports: [Icon],
  template: `
    @switch (type()) {
      @case ('loading') {
        <div class="state" role="status" aria-live="polite">
          <span class="spinner" aria-hidden="true"></span>
          <p class="title">{{ title() || 'Carregando...' }}</p>
        </div>
      }
      @case ('error') {
        <div class="state" role="alert">
          <span class="badge error"><tc-icon name="alert-circle" [size]="24" /></span>
          <p class="title">{{ title() || 'Algo deu errado' }}</p>
          @if (message()) {
            <p class="message">{{ message() }}</p>
          }
          @if (actionLabel()) {
            <button class="btn btn-secondary btn-sm" type="button" (click)="action.emit()">
              <tc-icon name="refresh-cw" [size]="16" /> {{ actionLabel() }}
            </button>
          }
        </div>
      }
      @default {
        <div class="state">
          <span class="badge"><tc-icon [name]="icon()" [size]="24" /></span>
          <p class="title">{{ title() }}</p>
          @if (message()) {
            <p class="message">{{ message() }}</p>
          }
          @if (actionLabel()) {
            <button class="btn btn-secondary btn-sm" type="button" (click)="action.emit()">{{ actionLabel() }}</button>
          }
        </div>
      }
    }
  `,
  styles: `
    .state { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.5rem; padding: 2.5rem 1rem; }
    .badge { display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%;
      background: var(--surface-2); color: var(--text-2); margin-bottom: 0.25rem; }
    .badge.error { background: var(--error-soft); color: var(--error); }
    .title { margin: 0; font-weight: 600; color: var(--text); }
    .message { margin: 0 0 0.5rem; max-width: 36ch; color: var(--text-2); font-size: 0.9rem; }
    .spinner { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--line); border-top-color: var(--red);
      animation: tc-spin 0.8s linear infinite; }
  `
})
export class StateView {
  readonly type = input<'loading' | 'empty' | 'error'>('empty');
  readonly icon = input<IconName>('inbox');
  readonly title = input('');
  readonly message = input<string | null>(null);
  readonly actionLabel = input<string | null>(null);
  readonly action = output<void>();
}

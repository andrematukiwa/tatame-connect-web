import { Component, input } from '@angular/core';

/** Logotipo provisório, só em texto: TATAME sobre CONNECT. */
@Component({
  selector: 'tc-wordmark',
  template: `
    <span class="wordmark" [class.sm]="size() === 'sm'" [class.lg]="size() === 'lg'" role="img" aria-label="Tatame Connect">
      <span class="top" aria-hidden="true">TATAME</span>
      <span class="bottom" aria-hidden="true">CONNECT</span>
    </span>
  `,
  styles: `
    :host { display: inline-flex; }
    .wordmark { display: inline-flex; flex-direction: column; line-height: 1; user-select: none; }
    .top { font-family: var(--font-display); font-weight: 900; font-style: italic; font-size: 1.35rem; letter-spacing: -0.02em; color: var(--text); }
    .bottom { font-family: var(--font); font-weight: 600; font-size: 0.6rem; letter-spacing: 0.42em; color: var(--red); margin-top: 2px; padding-left: 2px; }
    .sm .top { font-size: 1.1rem; }
    .sm .bottom { font-size: 0.5rem; }
    .lg .top { font-size: 2.25rem; }
    .lg .bottom { font-size: 0.85rem; }
  `
})
export class Wordmark {
  readonly size = input<'sm' | 'md' | 'lg'>('md');
}

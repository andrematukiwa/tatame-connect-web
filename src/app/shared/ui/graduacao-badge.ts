import { Component, computed, input } from '@angular/core';

/**
 * Graduação de qualquer modalidade. Com cores (faixa, luva), mostra a faixinha colorida;
 * sem cores (kyu/dan, títulos, sem graduação), só o texto.
 */
@Component({
  selector: 'tc-graduacao-badge',
  template: `
    @if (texto()) {
      <span class="badge">
        @if (cores().length) {
          <span class="swatch" [style.background]="cores()[0]" aria-hidden="true">
            @if (cores()[1]) {
              <span class="stripe" [style.background]="cores()[1]"></span>
            }
          </span>
        }
        {{ texto() }}
      </span>
    }
  `,
  styles: `
    :host { display: inline-flex; min-width: 0; }
    .badge { display: inline-flex; align-items: center; gap: 0.45rem; min-width: 0; padding: 0.2rem 0.6rem;
      border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line);
      font-size: 0.8rem; font-weight: 600; color: var(--text); white-space: nowrap; }
    .badge:has(.swatch) { padding-left: 0.3rem; }
    .swatch { position: relative; flex: none; width: 26px; height: 10px; border-radius: 3px; overflow: hidden;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.4); }
    .stripe { position: absolute; right: 0; top: 0; bottom: 0; width: 50%; }
  `
})
export class GraduacaoBadge {
  /** Nome da modalidade (ex.: "Judô"); opcional. */
  readonly modalidade = input<string | null>(null);
  /** Nome da graduação (ex.: "Faixa Roxa", "2º Dan"); opcional. */
  readonly graduacao = input<string | null>(null);
  readonly cores = input<string[]>([]);
  /** Junta "Faixa" ao nome quando a graduação é por cor de faixa. */
  readonly faixa = input(false);

  protected readonly texto = computed(() => {
    const grad = this.graduacao();
    const gradTexto = grad ? (this.faixa() ? `Faixa ${grad}` : grad) : null;
    return [this.modalidade(), gradTexto].filter(Boolean).join(' · ');
  });
}

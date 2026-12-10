import { Component, computed, input } from '@angular/core';
import { FAIXA_LABELS, FaixaEnum } from '../../core/models/professor.models';

const BELT_COLORS: Record<FaixaEnum, { bg: string; stripe?: string }> = {
  BRANCA: { bg: '#F1F1F1' },
  AZUL: { bg: '#1D4ED8' },
  ROXA: { bg: '#7C3AED' },
  MARROM: { bg: '#7A4A23' },
  PRETA: { bg: '#0A0A0A', stripe: '#E5232F' },
  CORAL: { bg: '#E5232F', stripe: '#0A0A0A' }
};

/** Faixa mostrada como uma pequena faixa colorida com o nome. */
@Component({
  selector: 'tc-belt-badge',
  template: `
    @if (colors(); as c) {
      <span class="belt">
        <span class="swatch" [style.background]="c.bg" aria-hidden="true">
          @if (c.stripe) {
            <span class="stripe" [style.background]="c.stripe"></span>
          }
        </span>
        Faixa {{ label() }}
      </span>
    }
  `,
  styles: `
    :host { display: inline-flex; }
    .belt { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.2rem 0.6rem 0.2rem 0.3rem;
      border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line);
      font-size: 0.8rem; font-weight: 600; color: var(--text); white-space: nowrap; }
    .swatch { position: relative; width: 26px; height: 10px; border-radius: 3px; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.18); }
    .stripe { position: absolute; right: 4px; top: 0; bottom: 0; width: 6px; }
  `
})
export class BeltBadge {
  readonly faixa = input<FaixaEnum | null | undefined>(null);
  protected readonly colors = computed(() => {
    const faixa = this.faixa();
    return faixa ? BELT_COLORS[faixa] : null;
  });
  protected readonly label = computed(() => {
    const faixa = this.faixa();
    return faixa ? FAIXA_LABELS[faixa] : '';
  });
}

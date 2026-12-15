import { Component, input } from '@angular/core';
import { cartelTexto, ProfessorModalidade } from '../../../core/models/modalidade.models';
import { GraduacaoBadge } from '../../../shared/ui/graduacao-badge';
import { Icon } from '../../../shared/ui/icon';

/** Modalidades do professor no perfil: graduação, experiência, equipe, cartel e títulos de cada uma. */
@Component({
  selector: 'app-modalidades-list',
  imports: [GraduacaoBadge, Icon],
  template: `
    <ul class="lista">
      @for (m of modalidades(); track $index; let primeira = $first) {
        <li class="mod">
          <div class="topo">
            <h4>{{ m.modalidadeNome }}</h4>
            @if (primeira && modalidades().length > 1) {
              <span class="principal">Principal</span>
            }
          </div>
          <div class="tags">
            @if (m.graduacaoNome) {
              <tc-graduacao-badge [graduacao]="m.graduacaoNome" [cores]="m.graduacaoCores" [faixa]="m.grupo === 'FAIXA'" />
            }
            <span class="anos"><tc-icon name="award" [size]="15" /> {{ m.tempoExperienciaAnos }} {{ m.tempoExperienciaAnos === 1 ? 'ano' : 'anos' }}</span>
          </div>
          @if (m.equipeLinhagem || cartel(m) || m.titulos) {
            <dl class="extras">
              @if (m.equipeLinhagem) {
                <div><dt><tc-icon name="shield" [size]="15" /> Equipe</dt><dd>{{ m.equipeLinhagem }}</dd></div>
              }
              @if (cartel(m)) {
                <div><dt><tc-icon name="target" [size]="15" /> Cartel</dt><dd>{{ cartel(m) }}</dd></div>
              }
              @if (m.titulos) {
                <div><dt><tc-icon name="award" [size]="15" /> Títulos</dt><dd>{{ m.titulos }}</dd></div>
              }
            </dl>
          }
        </li>
      }
    </ul>
  `,
  styles: `
    .lista { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.6rem; }
    .mod { padding: 0.9rem 1rem; border: 1px solid var(--line); border-radius: var(--r-lg); background: var(--surface-2);
      transition: border-color 0.15s ease; }
    .mod:hover { border-color: var(--line-strong); }
    .topo { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.6rem; margin-bottom: 0.5rem; }
    h4 { margin: 0; font-size: 1rem; font-weight: 800; overflow-wrap: anywhere; }
    .principal { padding: 0.1rem 0.5rem; border-radius: 999px; background: var(--red-soft); color: var(--red);
      font-size: 0.72rem; font-weight: 700; }
    .tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.75rem; }
    .anos { display: inline-flex; align-items: center; gap: 0.3rem; color: var(--text-2); font-size: 0.85rem; }
    .anos tc-icon { color: var(--red); }
    .extras { display: grid; gap: 0.35rem; margin: 0.75rem 0 0; padding-top: 0.75rem; border-top: 1px solid var(--line); }
    .extras div { display: grid; grid-template-columns: 6rem minmax(0, 1fr); gap: 0.5rem; font-size: 0.875rem; }
    dt { display: inline-flex; align-items: center; gap: 0.3rem; color: var(--text-3); }
    dd { margin: 0; color: var(--text); overflow-wrap: anywhere; }
  `
})
export class ModalidadesList {
  readonly modalidades = input.required<ProfessorModalidade[]>();
  protected readonly cartel = cartelTexto;
}

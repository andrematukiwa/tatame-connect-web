import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Avatar } from '../../../shared/ui/avatar';
import { GraduacaoBadge } from '../../../shared/ui/graduacao-badge';
import { Icon } from '../../../shared/ui/icon';
import { PageHeader } from '../../../shared/ui/page-header';
import { StateView } from '../../../shared/ui/state-view';
import { ProfessorService } from '../../../core/services/professor.service';
import { extractErrorMessage } from '../../../core/utils/api-error';
import { ModalidadeService } from '../../../core/services/modalidade.service';
import { experienciaMaxima, listarNomes, ProfessorModalidade } from '../../../core/models/modalidade.models';
import { COBRANCA_SUFIXO, formatarValor } from '../../../core/utils/valor';
import {
  ESPECIALIDADE_LABELS,
  EspecialidadeEnum,
  ProfessorResponse
} from '../../../core/models/professor.models';

@Component({
  selector: 'app-academia-dashboard',
  imports: [ReactiveFormsModule, RouterLink, Avatar, GraduacaoBadge, Icon, PageHeader, StateView],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class AcademiaDashboard implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly professorService = inject(ProfessorService);

  readonly formatarValor = formatarValor;
  readonly cobrancaSufixo = COBRANCA_SUFIXO;
  readonly especialidades = Object.entries(ESPECIALIDADE_LABELS) as [EspecialidadeEnum, string][];

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly resultados = signal<ProfessorResponse[]>([]);
  readonly totalElements = signal(0);
  readonly page = signal(0);
  readonly pageSize = 10;

  readonly filterForm = this.fb.nonNullable.group({
    cidade: [''],
    modalidade: [''],
    graduacaoMinima: [''],
    especialidade: ['' as EspecialidadeEnum | ''],
    valorMin: [null as number | null],
    valorMax: [null as number | null]
  });

  private readonly modalidadeService = inject(ModalidadeService);
  private readonly modalidadeEscolhida = toSignal(this.filterForm.controls.modalidade.valueChanges, { initialValue: '' });
  /** Modalidade da última busca: é a que aparece no cartão de cada professor. */
  private readonly modalidadeBuscada = signal('');

  readonly destaques = computed(() => this.modalidadeService.catalogo().filter((m) => m.destaque));
  // "Outra" é texto livre de cada professor: não dá para filtrar por ela.
  readonly outras = computed(() =>
    this.modalidadeService.catalogo().filter((m) => !m.destaque && m.codigo !== 'OUTRA')
  );
  /** Graduações da modalidade escolhida no filtro (vazio quando ela não tem graduação). */
  readonly graduacoes = computed(() => this.modalidadeService.porCodigo(this.modalidadeEscolhida())?.graduacoes ?? []);

  constructor() {
    this.modalidadeService.carregar();
    // Trocar a modalidade zera a graduação mínima, que é de outra lista.
    this.filterForm.controls.modalidade.valueChanges.pipe(takeUntilDestroyed()).subscribe(() =>
      this.filterForm.controls.graduacaoMinima.setValue('')
    );
    effect(() => {
      const graduacao = this.filterForm.controls.graduacaoMinima;
      if (this.graduacoes().length) {
        graduacao.enable({ emitEvent: false });
      } else {
        graduacao.disable({ emitEvent: false });
      }
    });
  }

  /** Modalidade mostrada no cartão: a filtrada, ou a principal do professor. */
  emDestaque(p: ProfessorResponse): ProfessorModalidade | undefined {
    return p.modalidades.find((m) => m.modalidade === this.modalidadeBuscada()) ?? p.modalidades[0];
  }

  anos(p: ProfessorResponse): number {
    return this.modalidadeBuscada() ? (this.emDestaque(p)?.tempoExperienciaAnos ?? 0) : experienciaMaxima(p.modalidades);
  }

  outrasModalidades(p: ProfessorResponse): string {
    const destaque = this.emDestaque(p);
    return 'Também ensina ' + listarNomes(p.modalidades.filter((m) => m !== destaque).map((m) => m.modalidadeNome));
  }

  ngOnInit(): void {
    this.buscar(0);
  }

  buscar(page = 0): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const raw = this.filterForm.getRawValue();
    this.modalidadeBuscada.set(raw.modalidade);

    this.professorService
      .search(
        {
          cidade: raw.cidade || undefined,
          modalidade: raw.modalidade || undefined,
          graduacaoMinima: (raw.modalidade && raw.graduacaoMinima) || undefined,
          especialidade: raw.especialidade || undefined,
          valorMin: raw.valorMin ?? undefined,
          valorMax: raw.valorMax ?? undefined
        },
        page,
        this.pageSize
      )
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          this.resultados.set(result.content);
          this.totalElements.set(result.page.totalElements);
          this.page.set(result.page.number);
        },
        error: (error: HttpErrorResponse) => {
          this.loading.set(false);
          this.errorMessage.set(extractErrorMessage(error));
        }
      });
  }

  proximaPagina(): void {
    if ((this.page() + 1) * this.pageSize < this.totalElements()) {
      this.buscar(this.page() + 1);
    }
  }

  paginaAnterior(): void {
    if (this.page() > 0) {
      this.buscar(this.page() - 1);
    }
  }
}

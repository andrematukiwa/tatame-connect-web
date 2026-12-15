import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  DIA_SEMANA_LABELS,
  DiaSemanaEnum,
  ESPECIALIDADE_LABELS,
  PERIODO_LABELS,
  PeriodoEnum,
  ProfessorResponse
} from '../../../core/models/professor.models';
import { ProfessorService } from '../../../core/services/professor.service';
import { COBRANCA_SUFIXO, formatarValor } from '../../../core/utils/valor';
import { whatsappLink } from '../../../core/utils/whatsapp';
import { Avatar } from '../../../shared/ui/avatar';
import { GraduacaoBadge } from '../../../shared/ui/graduacao-badge';
import { experienciaMaxima } from '../../../core/models/modalidade.models';
import { ModalidadesList } from './modalidades-list';
import { Icon, IconName } from '../../../shared/ui/icon';
import { PageHeader } from '../../../shared/ui/page-header';
import { StateView } from '../../../shared/ui/state-view';

const DIAS: DiaSemanaEnum[] = ['SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', 'DOMINGO'];
const PERIODOS: { value: PeriodoEnum; icon: IconName }[] = [
  { value: 'MANHA', icon: 'sun' },
  { value: 'TARDE', icon: 'sunset' },
  { value: 'NOITE', icon: 'moon' }
];

/** Perfil público do professor, visto pela academia. Só mostra o que o professor cadastrou. */
@Component({
  selector: 'app-professor-detail',
  imports: [Avatar, GraduacaoBadge, ModalidadesList, Icon, PageHeader, StateView],
  templateUrl: './professor-detail.html',
  styleUrl: './professor-detail.scss'
})
export class ProfessorDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly professorService = inject(ProfessorService);

  readonly especialidadeLabels = ESPECIALIDADE_LABELS;
  readonly diaSemanaLabels = DIA_SEMANA_LABELS;
  readonly periodoLabels = PERIODO_LABELS;
  readonly cobrancaSufixo = COBRANCA_SUFIXO;

  readonly loading = signal(true);
  readonly professor = signal<ProfessorResponse | null>(null);
  readonly errorMessage = signal<string | null>(null);

  /** Maior experiência entre as modalidades. */
  readonly experiencia = computed(() => experienciaMaxima(this.professor()?.modalidades ?? []));
  readonly primeiroNome = computed(() => this.professor()?.nomeCompleto.trim().split(/\s+/)[0] ?? '');

  readonly valor = computed(() => {
    const atual = this.professor();
    return atual ? formatarValor(atual.valorPretendido) : '';
  });

  /** Semana inteira, marcando os dias que o professor informou. */
  readonly semana = computed(() => {
    const dias = this.professor()?.diasDisponiveis ?? [];
    return DIAS.map((dia) => ({ dia, label: DIA_SEMANA_LABELS[dia], ativo: dias.includes(dia) }));
  });

  readonly periodos = computed(() => {
    const periodos = this.professor()?.periodosDisponiveis ?? [];
    return PERIODOS.map((p) => ({ ...p, label: PERIODO_LABELS[p.value], ativo: periodos.includes(p.value) }));
  });

  readonly linkWhatsapp = computed(() => {
    const atual = this.professor();
    if (!atual) {
      return '';
    }
    return whatsappLink(
      atual.telefoneWhatsapp,
      `Olá, ${atual.nomeCompleto}! Vi seu perfil no Tatame Connect e temos interesse no seu trabalho.`
    );
  });

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      this.errorMessage.set('Professor não encontrado.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.professorService.getById(id).subscribe({
      next: (professor) => {
        this.loading.set(false);
        this.professor.set(professor);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Não foi possível carregar este perfil.');
      }
    });
  }
}

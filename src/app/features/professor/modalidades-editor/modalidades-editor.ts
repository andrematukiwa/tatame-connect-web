import { Component, computed, inject, input, model } from '@angular/core';
import {
  exigeGraduacao,
  MAX_MODALIDADES,
  ModalidadeCatalogo,
  ProfessorModalidade,
  ProfessorModalidadeRequest
} from '../../../core/models/modalidade.models';
import { ModalidadeService } from '../../../core/services/modalidade.service';
import { Icon } from '../../../shared/ui/icon';

/** Uma modalidade sendo preenchida no formulário. */
export interface ModalidadeForm {
  modalidade: string;
  nomeOutra: string;
  graduacao: string;
  tempoExperienciaAnos: number | null;
  equipeLinhagem: string;
  cartelVitorias: number | null;
  cartelDerrotas: number | null;
  cartelEmpates: number | null;
  titulos: string;
}

type CampoTexto = 'nomeOutra' | 'graduacao' | 'equipeLinhagem' | 'titulos';
type CampoNumero = 'tempoExperienciaAnos' | 'cartelVitorias' | 'cartelDerrotas' | 'cartelEmpates';

function vazia(modalidade: string): ModalidadeForm {
  return {
    modalidade,
    nomeOutra: '',
    graduacao: '',
    tempoExperienciaAnos: null,
    equipeLinhagem: '',
    cartelVitorias: null,
    cartelDerrotas: null,
    cartelEmpates: null,
    titulos: ''
  };
}

/** Modalidades vindas da API, prontas para editar. */
export function modalidadesDoPerfil(lista: ProfessorModalidade[]): ModalidadeForm[] {
  return lista.map((m) => ({
    modalidade: m.modalidade,
    nomeOutra: m.modalidade === 'OUTRA' ? m.modalidadeNome : '',
    graduacao: m.graduacao ?? '',
    tempoExperienciaAnos: m.tempoExperienciaAnos,
    equipeLinhagem: m.equipeLinhagem ?? '',
    cartelVitorias: m.cartelVitorias,
    cartelDerrotas: m.cartelDerrotas,
    cartelEmpates: m.cartelEmpates,
    titulos: m.titulos ?? ''
  }));
}

/** Formato que a API espera; só envia o que a modalidade usa. */
export function modalidadesParaEnviar(lista: ModalidadeForm[], catalogo: ModalidadeCatalogo[]): ProfessorModalidadeRequest[] {
  return lista.map((m) => {
    const info = catalogo.find((c) => c.codigo === m.modalidade);
    const semGraduacao = info?.grupo === 'SEM_GRADUACAO';
    const texto = (v: string) => v.trim() || null;
    return {
      modalidade: m.modalidade,
      nomeOutra: m.modalidade === 'OUTRA' ? texto(m.nomeOutra) : null,
      graduacao: semGraduacao ? null : texto(m.graduacao),
      tempoExperienciaAnos: m.tempoExperienciaAnos,
      equipeLinhagem: texto(m.equipeLinhagem),
      cartelVitorias: semGraduacao ? m.cartelVitorias : null,
      cartelDerrotas: semGraduacao ? m.cartelDerrotas : null,
      cartelEmpates: semGraduacao ? m.cartelEmpates : null,
      titulos: texto(m.titulos)
    };
  });
}

/** Primeira pendência encontrada, ou null quando está tudo certo. */
export function validarModalidades(lista: ModalidadeForm[], catalogo: ModalidadeCatalogo[]): string | null {
  if (lista.length === 0) {
    return 'Escolha ao menos uma modalidade que você ensina.';
  }
  for (const m of lista) {
    const info = catalogo.find((c) => c.codigo === m.modalidade);
    const nome = m.modalidade === 'OUTRA' ? m.nomeOutra.trim() || 'Outra' : (info?.nome ?? m.modalidade);
    if (m.modalidade === 'OUTRA' && !m.nomeOutra.trim()) {
      return 'Informe o nome da modalidade em "Outra".';
    }
    if (info && exigeGraduacao(info) && !m.graduacao) {
      return `Escolha a graduação em ${nome}.`;
    }
    if (m.tempoExperienciaAnos === null || m.tempoExperienciaAnos < 0 || m.tempoExperienciaAnos > 80) {
      return `Informe os anos de experiência em ${nome}.`;
    }
  }
  return null;
}

/**
 * Escolha das modalidades que o professor ensina e, para cada uma, só os campos dela:
 * faixa ou graduação do catálogo, experiência, equipe, e cartel quando não há graduação.
 */
@Component({
  selector: 'app-modalidades-editor',
  imports: [Icon],
  templateUrl: './modalidades-editor.html',
  styleUrl: './modalidades-editor.scss'
})
export class ModalidadesEditor {
  private readonly modalidadeService = inject(ModalidadeService);

  readonly modalidades = model<ModalidadeForm[]>([]);
  /** Prefixo dos ids dos campos (evita ids repetidos). */
  readonly idPrefixo = input('mod');

  readonly max = MAX_MODALIDADES;
  readonly catalogo = this.modalidadeService.catalogo;
  readonly erroCatalogo = this.modalidadeService.erro;

  readonly destaques = computed(() => this.catalogo().filter((m) => m.destaque));
  /** Outras ainda não escolhidas ("Outra" pode repetir, com nomes diferentes). */
  readonly outrasDisponiveis = computed(() => {
    const escolhidas = new Set(this.modalidades().map((m) => m.modalidade));
    return this.catalogo().filter((m) => !m.destaque && (m.codigo === 'OUTRA' || !escolhidas.has(m.codigo)));
  });
  readonly cheio = computed(() => this.modalidades().length >= MAX_MODALIDADES);

  constructor() {
    this.modalidadeService.carregar();
  }

  info(codigo: string): ModalidadeCatalogo | undefined {
    return this.catalogo().find((m) => m.codigo === codigo);
  }

  exigeGraduacao(codigo: string): boolean {
    const info = this.info(codigo);
    return !!info && exigeGraduacao(info);
  }

  escolhida(codigo: string): boolean {
    return this.modalidades().some((m) => m.modalidade === codigo);
  }

  /** Chip das mais procuradas: marca ou desmarca. */
  alternar(codigo: string): void {
    if (this.escolhida(codigo)) {
      this.modalidades.update((lista) => lista.filter((m) => m.modalidade !== codigo));
    } else if (!this.cheio()) {
      this.modalidades.update((lista) => [...lista, vazia(codigo)]);
    }
  }

  adicionarDaLista(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const codigo = select.value;
    select.value = '';
    if (codigo && !this.cheio()) {
      this.modalidades.update((lista) => [...lista, vazia(codigo)]);
    }
  }

  remover(indice: number): void {
    this.modalidades.update((lista) => lista.filter((_, i) => i !== indice));
  }

  tornarPrincipal(indice: number): void {
    this.modalidades.update((lista) => [lista[indice], ...lista.filter((_, i) => i !== indice)]);
  }

  texto(indice: number, campo: CampoTexto, event: Event): void {
    const valor = (event.target as HTMLInputElement | HTMLSelectElement).value;
    this.alterar(indice, { [campo]: valor });
  }

  numero(indice: number, campo: CampoNumero, event: Event): void {
    const bruto = (event.target as HTMLInputElement).value;
    this.alterar(indice, { [campo]: bruto === '' ? null : Number(bruto) });
  }

  nomeDe(m: ModalidadeForm): string {
    if (m.modalidade === 'OUTRA') {
      return m.nomeOutra.trim() || 'Outra modalidade';
    }
    return this.info(m.modalidade)?.nome ?? m.modalidade;
  }

  private alterar(indice: number, mudanca: Partial<ModalidadeForm>): void {
    this.modalidades.update((lista) => lista.map((m, i) => (i === indice ? { ...m, ...mudanca } : m)));
  }
}

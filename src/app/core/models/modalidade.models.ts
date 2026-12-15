/** Catálogo de modalidades servido pela API (GET /modalidades). */

export type GrupoModalidade = 'FAIXA' | 'GRADUACAO' | 'SEM_GRADUACAO' | 'OUTRA';

export interface Graduacao {
  codigo: string;
  nome: string;
  /** Cores da faixa/luva em hexadecimal; vazio quando a graduação não é por cor. */
  cores: string[];
}

export interface ModalidadeCatalogo {
  codigo: string;
  nome: string;
  grupo: GrupoModalidade;
  /** Uma das 10 mais procuradas: aparece em destaque. */
  destaque: boolean;
  /** Luta agarrada: libera a especialidade No-Gi. */
  grappling: boolean;
  observacao: string | null;
  /** Em ordem crescente. */
  graduacoes: Graduacao[];
}

/** Modalidade como o professor envia no cadastro e na edição. */
export interface ProfessorModalidadeRequest {
  modalidade: string;
  nomeOutra?: string | null;
  graduacao?: string | null;
  tempoExperienciaAnos: number | null;
  equipeLinhagem?: string | null;
  cartelVitorias?: number | null;
  cartelDerrotas?: number | null;
  cartelEmpates?: number | null;
  titulos?: string | null;
}

/** Modalidade do professor como a API devolve, já com os nomes para exibir. */
export interface ProfessorModalidade {
  modalidade: string;
  modalidadeNome: string;
  grupo: GrupoModalidade;
  graduacao: string | null;
  graduacaoNome: string | null;
  graduacaoCores: string[];
  tempoExperienciaAnos: number;
  equipeLinhagem: string | null;
  cartelVitorias: number | null;
  cartelDerrotas: number | null;
  cartelEmpates: number | null;
  titulos: string | null;
}

export const MAX_MODALIDADES = 5;

/** Pede graduação do catálogo (faixa, kyu/dan ou título). */
export function exigeGraduacao(m: Pick<ModalidadeCatalogo, 'grupo'>): boolean {
  return m.grupo === 'FAIXA' || m.grupo === 'GRADUACAO';
}

/** Maior experiência entre as modalidades do professor. */
export function experienciaMaxima(modalidades: ProfessorModalidade[]): number {
  return modalidades.reduce((max, m) => Math.max(max, m.tempoExperienciaAnos ?? 0), 0);
}

/** "9V · 2D · 1E" (só o que foi informado), ou null. */
export function cartelTexto(m: Pick<ProfessorModalidade, 'cartelVitorias' | 'cartelDerrotas' | 'cartelEmpates'>): string | null {
  const partes = [
    [m.cartelVitorias, 'V'],
    [m.cartelDerrotas, 'D'],
    [m.cartelEmpates, 'E']
  ]
    .filter(([n]) => n !== null && n !== undefined)
    .map(([n, s]) => `${n}${s}`);
  return partes.length ? partes.join(' · ') : null;
}

/** "Judô", "Judô e Muay Thai", "Judô, Boxe e MMA". */
export function listarNomes(nomes: string[]): string {
  if (nomes.length <= 1) {
    return nomes[0] ?? '';
  }
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
}

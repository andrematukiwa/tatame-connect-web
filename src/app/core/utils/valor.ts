import { TipoCobrancaEnum } from '../models/professor.models';

const COM_CENTAVOS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const SEM_CENTAVOS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

/** "R$ 1.500" quando o valor é inteiro; "R$ 99,50" quando tem centavos. */
export function formatarValor(valor: number): string {
  return (Number.isInteger(valor) ? SEM_CENTAVOS : COM_CENTAVOS).format(valor);
}

/** Complemento que diz a que o valor se refere. */
export const COBRANCA_SUFIXO: Record<TipoCobrancaEnum, string> = {
  POR_AULA: 'por aula',
  MENSAL: 'por mês',
  A_COMBINAR: 'a combinar'
};

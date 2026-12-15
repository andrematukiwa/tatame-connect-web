import { COBRANCA_SUFIXO, formatarValor } from './valor';

describe('formatarValor', () => {
  it('formata em reais sem centavos zerados', () => {
    expect(formatarValor(1500)).toBe('R$ 1.500');
  });

  it('mantém os centavos quando existem', () => {
    expect(formatarValor(99.5)).toBe('R$ 99,50');
  });

  it('diz a que o valor se refere', () => {
    expect(COBRANCA_SUFIXO.MENSAL).toBe('por mês');
    expect(COBRANCA_SUFIXO.POR_AULA).toBe('por aula');
  });
});

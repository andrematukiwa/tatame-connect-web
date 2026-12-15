import { cartelTexto, experienciaMaxima, listarNomes, ProfessorModalidade } from './modalidade.models';

const m = (anos: number): ProfessorModalidade =>
  ({ tempoExperienciaAnos: anos }) as ProfessorModalidade;

describe('modalidade.models', () => {
  it('usa a maior experiência entre as modalidades', () => {
    expect(experienciaMaxima([m(3), m(12), m(6)])).toBe(12);
    expect(experienciaMaxima([])).toBe(0);
  });

  it('mostra só a parte do cartel que foi informada', () => {
    expect(cartelTexto({ cartelVitorias: 9, cartelDerrotas: 2, cartelEmpates: 0 })).toBe('9V · 2D · 0E');
    expect(cartelTexto({ cartelVitorias: 5, cartelDerrotas: null, cartelEmpates: null })).toBe('5V');
    expect(cartelTexto({ cartelVitorias: null, cartelDerrotas: null, cartelEmpates: null })).toBeNull();
  });

  it('junta nomes em português', () => {
    expect(listarNomes(['Judô'])).toBe('Judô');
    expect(listarNomes(['Judô', 'Boxe'])).toBe('Judô e Boxe');
    expect(listarNomes(['Judô', 'Boxe', 'MMA'])).toBe('Judô, Boxe e MMA');
  });
});

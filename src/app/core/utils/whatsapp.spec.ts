import { whatsappLink } from './whatsapp';

describe('whatsappLink', () => {
  it('coloca o código do Brasil quando falta', () => {
    expect(whatsappLink('(11) 99999-0000', 'Olá!')).toBe('https://wa.me/5511999990000?text=Ol%C3%A1!');
  });

  it('não repete o código do Brasil', () => {
    expect(whatsappLink('+55 11 99999-0000', 'Oi')).toBe('https://wa.me/5511999990000?text=Oi');
  });

  it('não confunde o DDD 55 com o código do país', () => {
    expect(whatsappLink('(55) 99999-0000', 'Oi')).toBe('https://wa.me/5555999990000?text=Oi');
  });

  it('ignora o zero antes do DDD', () => {
    expect(whatsappLink('011 99999-0000', 'Oi')).toBe('https://wa.me/5511999990000?text=Oi');
  });
});

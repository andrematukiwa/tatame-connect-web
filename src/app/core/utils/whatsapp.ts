/** Monta o link do WhatsApp. Aceita número com ou sem o código do Brasil (55). */
export function whatsappLink(telefone: string, mensagem: string): string {
  const digitos = telefone.replace(/\D/g, '').replace(/^0+/, '');
  // DDD + número tem 10 ou 11 dígitos; com 12 ou 13 começando por 55, o código do país já veio.
  const temCodigoPais = digitos.startsWith('55') && digitos.length >= 12;
  return `https://wa.me/${temCodigoPais ? digitos : '55' + digitos}?text=${encodeURIComponent(mensagem)}`;
}

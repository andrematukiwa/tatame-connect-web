import { environment } from '../../../environments/environment';

/**
 * Chama a API assim que o site abre, para ela já ir subindo enquanto a pessoa lê a tela
 * ou preenche o login. Roda em silêncio: não usa o HttpClient, então não liga o aviso de espera.
 */
export function wakeServer(): void {
  fetch(`${environment.apiUrl}/actuator/health`, { mode: 'no-cors', cache: 'no-store' }).catch(() => {
    // Sem rede ou servidor fora: quem avisa é a chamada real (login, cadastro etc.).
  });
}

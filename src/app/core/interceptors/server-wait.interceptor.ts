import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { TimeoutError, catchError, finalize, throwError, timeout, timer } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Depois desse tempo sem resposta, a tela avisa que o servidor pode estar acordando. */
export const SLOW_REQUEST_MS = 5_000;
/** Tempo máximo de espera: cobre a subida da API no plano gratuito (~3 min) com folga. */
export const REQUEST_TIMEOUT_MS = 240_000;

/** Status usado quando a chamada passa do tempo máximo (não vem do servidor). */
export const TIMEOUT_STATUS = 408;

/** Quantas chamadas à API estão demorando, para o aviso global. */
@Injectable({ providedIn: 'root' })
export class ServerWaitService {
  private readonly slowCount = signal(0);
  readonly waiting = computed(() => this.slowCount() > 0);

  markSlow(): void {
    this.slowCount.update((n) => n + 1);
  }

  unmarkSlow(): void {
    this.slowCount.update((n) => Math.max(0, n - 1));
  }
}

/**
 * Chamadas à API que passam de 5 s ligam o aviso "servidor acordando".
 * Depois de 4 min, a chamada é encerrada com erro, para a tela não carregar para sempre.
 */
export const serverWaitInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const waitService = inject(ServerWaitService);
  let slow = false;
  const slowTimer = timer(SLOW_REQUEST_MS).subscribe(() => {
    slow = true;
    waitService.markSlow();
  });

  return next(req).pipe(
    timeout(REQUEST_TIMEOUT_MS),
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        return throwError(
          () =>
            new HttpErrorResponse({
              status: TIMEOUT_STATUS,
              statusText: 'Timeout',
              url: req.urlWithParams,
              error: { message: 'O servidor demorou demais para responder. Tente novamente em instantes.' }
            })
        );
      }
      return throwError(() => error);
    }),
    finalize(() => {
      slowTimer.unsubscribe();
      if (slow) {
        waitService.unmarkSlow();
      }
    })
  );
};

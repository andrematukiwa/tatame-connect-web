import { Component, inject } from '@angular/core';
import { ServerWaitService } from '../../core/interceptors/server-wait.interceptor';

/** Aviso fixo enquanto alguma chamada à API está demorando (ex.: servidor acordando). */
@Component({
  selector: 'tc-server-wait-banner',
  template: `
    @if (waitService.waiting()) {
      <div class="banner" role="status" aria-live="polite">
        <span class="spinner" aria-hidden="true"></span>
        <span>
          <strong>Acordando o servidor...</strong>
          Na primeira vez depois de um tempo parado, isso pode levar até 3 minutos. Não feche a página.
        </span>
      </div>
    }
  `,
  styles: `
    .banner { position: fixed; top: calc(12px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%);
      z-index: 1100; width: min(calc(100% - 24px), 520px); display: flex; align-items: flex-start; gap: 0.75rem;
      padding: 0.85rem 1rem; border-radius: var(--r); background: var(--surface-3); border: 1px solid var(--warning);
      color: var(--text); font-size: 0.9rem; line-height: 1.4; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
      animation: tc-banner-in 0.18s ease-out; }
    strong { display: block; color: var(--warning); margin-bottom: 2px; }
    .spinner { flex-shrink: 0; width: 18px; height: 18px; margin-top: 2px; border-radius: 50%;
      border: 2px solid var(--line-strong); border-top-color: var(--warning); animation: tc-spin 0.8s linear infinite; }
    @keyframes tc-banner-in { from { opacity: 0; transform: translate(-50%, -8px); } }
  `
})
export class ServerWaitBanner {
  protected readonly waitService = inject(ServerWaitService);
}

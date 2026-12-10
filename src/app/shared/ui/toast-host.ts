import { Component, inject } from '@angular/core';
import { Icon } from './icon';
import { ToastService } from './toast.service';

@Component({
  selector: 'tc-toast-host',
  imports: [Icon],
  template: `
    <div class="host" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="toast.kind" [attr.role]="toast.kind === 'error' ? 'alert' : 'status'">
          <tc-icon [name]="toast.kind === 'success' ? 'check-circle' : toast.kind === 'error' ? 'alert-circle' : 'info'" />
          <span class="msg">{{ toast.message }}</span>
          <button type="button" class="close" (click)="toastService.dismiss(toast.id)" aria-label="Fechar aviso">
            <tc-icon name="x" [size]="16" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .host { position: fixed; left: 50%; transform: translateX(-50%); z-index: 1000;
      bottom: calc(var(--tabbar-h) + 12px + env(safe-area-inset-bottom)); width: min(calc(100% - 24px), 420px);
      display: flex; flex-direction: column; gap: 0.5rem; pointer-events: none; }
    @media (min-width: 1024px) { .host { bottom: 24px; } }
    .toast { pointer-events: auto; display: flex; align-items: center; gap: 0.6rem; padding: 0.6rem 0.6rem 0.6rem 1rem;
      border-radius: var(--r); background: var(--surface-3); border: 1px solid var(--line-strong); color: var(--text);
      box-shadow: 0 10px 30px rgba(0,0,0,0.45); font-size: 0.9rem; animation: tc-toast-in 0.18s ease-out; }
    .toast.success tc-icon { color: var(--success); }
    .toast.error tc-icon { color: var(--error); }
    .toast.info tc-icon { color: var(--blue); }
    .msg { flex: 1; }
    .close { display: grid; place-items: center; width: 36px; height: 36px; border: 0; border-radius: var(--r-sm);
      background: transparent; color: var(--text-2); cursor: pointer; }
    .close:hover { background: var(--surface-2); color: var(--text); }
    @keyframes tc-toast-in { from { opacity: 0; transform: translateY(8px); } }
  `
})
export class ToastHost {
  protected readonly toastService = inject(ToastService);
}

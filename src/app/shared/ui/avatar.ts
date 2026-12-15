import { Component, computed, input, linkedSignal } from '@angular/core';
import { RoleEnum } from '../../core/models/auth.models';

/** Foto ou iniciais (também quando a foto não carrega). Anel azul para academia, vermelho para professor. */
@Component({
  selector: 'tc-avatar',
  template: `
    <span
      class="avatar"
      [class.academia]="role() === 'ACADEMIA'"
      [class.professor]="role() === 'PROFESSOR'"
      [style.width.px]="size()"
      [style.height.px]="size()"
      [style.font-size.px]="size() * 0.38"
    >
      @if (src() && !failed()) {
        <img [src]="src()" [alt]="name() ? 'Foto de ' + name() : ''" loading="lazy" (error)="failed.set(true)" />
      } @else {
        <span aria-hidden="true">{{ initials() }}</span>
      }
    </span>
  `,
  styles: `
    :host { display: inline-flex; flex-shrink: 0; }
    .avatar { display: inline-grid; place-items: center; border-radius: 50%; overflow: hidden;
      background: var(--surface-3); color: var(--text); font-family: var(--font-display); font-weight: 800;
      box-shadow: 0 0 0 2px var(--line); }
    .avatar.professor { box-shadow: 0 0 0 2px var(--red); }
    .avatar.academia { box-shadow: 0 0 0 2px var(--blue); }
    img { width: 100%; height: 100%; object-fit: cover; }
  `
})
export class Avatar {
  readonly src = input<string | null | undefined>(null);
  readonly name = input<string | null | undefined>('');
  readonly role = input<RoleEnum | null>(null);
  readonly size = input(48);

  /** Volta a tentar sempre que a foto muda. */
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });

  protected readonly initials = computed(() => {
    const parts = (this.name() ?? '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      return '?';
    }
    const first = parts[0][0];
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  });
}

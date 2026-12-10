import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Avatar } from '../../shared/ui/avatar';
import { Icon } from '../../shared/ui/icon';
import { PageHeader } from '../../shared/ui/page-header';
import { CurrentProfileService } from '../../shared/layout/current-profile.service';

/** Conta: dados de acesso e saída. Substitui o botão "Sair" que ficava na navbar antiga. */
@Component({
  selector: 'app-conta',
  imports: [RouterLink, Avatar, Icon, PageHeader],
  template: `
    <tc-page-header title="Conta" subtitle="Seus dados de acesso." />

    <div class="page">
      @if (user(); as u) {
        <section class="card who">
          <tc-avatar [src]="profile().photoUrl" [name]="profile().name || u.email" [role]="u.role" [size]="56" />
          <div class="info">
            @if (profile().name) {
              <span class="name">{{ profile().name }}</span>
            }
            <span class="label">E-mail</span>
            <span class="email">{{ u.email }}</span>
            <span class="role" [class.academia]="u.role === 'ACADEMIA'">{{ roleLabel() }}</span>
          </div>
        </section>

        <nav class="card list" aria-label="Atalhos da conta">
          <a class="item" [routerLink]="profileLink()">
            <tc-icon name="user" />
            <span>{{ u.role === 'ACADEMIA' ? 'Perfil da academia' : 'Meu perfil' }}</span>
            <tc-icon class="chev" name="chevron-right" [size]="18" />
          </a>
        </nav>

        <button class="btn btn-danger btn-block" type="button" (click)="logout()">
          <tc-icon name="log-out" [size]="18" /> Sair da conta
        </button>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .page { display: flex; flex-direction: column; gap: 1rem; }
    .page > * { width: 100%; max-width: 560px; }
    .who { display: flex; align-items: center; gap: 1rem; }
    .info { display: flex; flex-direction: column; min-width: 0; gap: 2px; }
    .name { font-weight: 700; font-size: 1.05rem; margin-bottom: 0.35rem; overflow-wrap: anywhere; }
    .label { font-size: 0.75rem; color: var(--text-3); }
    .email { font-weight: 600; overflow-wrap: anywhere; }
    .role { align-self: flex-start; margin-top: 0.35rem; padding: 0.15rem 0.6rem; border-radius: 999px;
      font-size: 0.75rem; font-weight: 600; color: var(--red); background: var(--red-soft); }
    .role.academia { color: var(--blue); background: var(--blue-soft); }
    .list { padding: 0.25rem; }
    .item { display: flex; align-items: center; gap: 0.75rem; min-height: 52px; padding: 0 0.75rem;
      border-radius: var(--r); color: var(--text); text-decoration: none; }
    .item:hover { background: var(--surface-2); }
    .item span { flex: 1; }
    .chev { color: var(--text-3); }
  `
})
export class Conta {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly currentProfile = inject(CurrentProfileService);

  protected readonly user = this.authService.currentUser;
  protected readonly profile = this.currentProfile.profile;
  protected readonly roleLabel = computed(() => (this.user()?.role === 'ACADEMIA' ? 'Academia' : 'Professor'));
  protected readonly profileLink = computed(() =>
    this.user()?.role === 'ACADEMIA' ? '/academia/perfil' : '/professor/perfil'
  );

  logout(): void {
    this.authService.logout();
    this.currentProfile.clear();
    this.router.navigateByUrl('/login');
  }
}

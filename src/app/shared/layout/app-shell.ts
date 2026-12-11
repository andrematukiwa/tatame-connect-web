import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { RoleEnum } from '../../core/models/auth.models';
import { AuthService } from '../../core/services/auth.service';
import { Avatar } from '../ui/avatar';
import { CurrentProfileService } from './current-profile.service';
import { Icon, IconName } from '../ui/icon';
import { Wordmark } from '../ui/wordmark';

interface NavTab {
  label: string;
  icon: IconName;
  link: string;
  /** Prefixos de URL que deixam a aba ativa (ex.: o detalhe do professor fica em "Professores"). */
  match: string[];
}

// Por enquanto só destinos que já existem. Início, Vagas e Favoritos entram nas próximas etapas.
const TABS: Record<RoleEnum, NavTab[]> = {
  ACADEMIA: [
    { label: 'Professores', icon: 'search', link: '/academia/dashboard', match: ['/academia/dashboard', '/academia/professores'] },
    { label: 'Perfil', icon: 'user', link: '/academia/perfil', match: ['/academia/perfil'] },
    { label: 'Conta', icon: 'settings', link: '/conta', match: ['/conta'] }
  ],
  PROFESSOR: [
    { label: 'Academias', icon: 'search', link: '/professor/academias', match: ['/professor/academias'] },
    { label: 'Perfil', icon: 'user', link: '/professor/perfil', match: ['/professor/perfil'] },
    { label: 'Conta', icon: 'settings', link: '/conta', match: ['/conta'] }
  ]
};

/** Moldura das telas logadas: barra superior e abas no celular, barra lateral no desktop. */
@Component({
  selector: 'tc-app-shell',
  imports: [RouterOutlet, RouterLink, Icon, Wordmark, Avatar],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss'
})
export class AppShell {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly currentProfile = inject(CurrentProfileService);

  protected readonly user = this.authService.currentUser;
  protected readonly profile = this.currentProfile.profile;
  protected readonly role = computed(() => this.user()?.role ?? null);
  protected readonly roleLabel = computed(() => (this.role() === 'ACADEMIA' ? 'Academia' : 'Professor'));
  protected readonly tabs = computed(() => {
    const role = this.role();
    return role ? TABS[role] : [];
  });
  protected readonly homeLink = computed(() => this.tabs()[0]?.link ?? '/');

  constructor() {
    // Busca nome e foto de quem está logado para o avatar do menu.
    effect(() => {
      const user = this.user();
      if (user) {
        this.currentProfile.load(user.userId, user.role);
      }
    });
  }

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  protected isActive(tab: NavTab): boolean {
    const path = this.url().split(/[?#]/)[0];
    return tab.match.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
  }
}

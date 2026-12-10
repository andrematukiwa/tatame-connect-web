import { Injectable, inject, signal } from '@angular/core';
import { RoleEnum } from '../../core/models/auth.models';
import { AcademiaService } from '../../core/services/academia.service';
import { ProfessorService } from '../../core/services/professor.service';

export interface CurrentProfile {
  /** Nome da academia ou nome completo do professor. */
  name: string | null;
  /** Foto de perfil do professor ou foto de capa da academia. */
  photoUrl: string | null;
}

/**
 * Nome e foto de quem está logado, para o menu e a tela Conta.
 * O shell carrega uma vez por login; as telas de perfil avisam quando a foto ou o nome mudam.
 */
@Injectable({ providedIn: 'root' })
export class CurrentProfileService {
  private readonly professorService = inject(ProfessorService);
  private readonly academiaService = inject(AcademiaService);

  readonly profile = signal<CurrentProfile>({ name: null, photoUrl: null });
  private loadedFor: string | null = null;

  /** Busca o perfil do usuário logado, se ainda não buscou para ele. */
  load(userId: string, role: RoleEnum): void {
    if (this.loadedFor === userId) {
      return;
    }
    this.loadedFor = userId;
    this.profile.set({ name: null, photoUrl: null });

    if (role === 'ACADEMIA') {
      this.academiaService.getMyProfile().subscribe({
        next: (p) => this.update(p.nomeAcademia, p.fotoCapaUrl),
        error: () => (this.loadedFor = null)
      });
    } else {
      this.professorService.getMyProfile().subscribe({
        next: (p) => this.update(p.nomeCompleto, p.fotoUrl),
        error: () => (this.loadedFor = null)
      });
    }
  }

  update(name: string | null, photoUrl: string | null): void {
    this.profile.set({ name, photoUrl });
  }

  /** Esquece o perfil, ex.: ao sair da conta. */
  clear(): void {
    this.loadedFor = null;
    this.profile.set({ name: null, photoUrl: null });
  }
}

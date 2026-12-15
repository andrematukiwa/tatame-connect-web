import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AcademiaDetailResponse, TIPO_ESPACO_LABELS } from '../../../core/models/academia.models';
import { AcademiaService } from '../../../core/services/academia.service';
import { extractErrorMessage } from '../../../core/utils/api-error';
import { listarNomes } from '../../../core/models/modalidade.models';
import { ProfessorService } from '../../../core/services/professor.service';
import { whatsappLink } from '../../../core/utils/whatsapp';
import { Avatar } from '../../../shared/ui/avatar';
import { Icon } from '../../../shared/ui/icon';
import { PageHeader } from '../../../shared/ui/page-header';
import { StateView } from '../../../shared/ui/state-view';

/** Perfil de uma academia visto pelo professor, com contato direto pelo WhatsApp. */
@Component({
  selector: 'app-professor-academia-detail',
  imports: [Avatar, Icon, PageHeader, StateView],
  template: `
    <tc-page-header title="Academia" backLink="/professor/academias" backLabel="Academias" />

    <div class="page">
      @if (loading()) {
        <tc-state type="loading" title="Carregando academia..." />
      } @else if (errorMessage()) {
        <tc-state type="error" title="Não foi possível abrir" [message]="errorMessage()" actionLabel="Tentar de novo" (action)="carregar()" />
      } @else if (academia(); as a) {
        <article class="card perfil">
          <div class="cover" [class.empty]="!a.fotoCapaUrl">
            @if (a.fotoCapaUrl) {
              <img [src]="a.fotoCapaUrl" [alt]="'Foto de ' + a.nomeAcademia" />
            } @else {
              <tc-avatar [name]="a.nomeAcademia" role="ACADEMIA" [size]="88" />
            }
          </div>
          <div class="body">
            <h2>{{ a.nomeAcademia }}</h2>
            @if (a.tipoEspaco) {
              <span class="tag">{{ tipoLabels[a.tipoEspaco] }}</span>
            }
            <p class="meta"><tc-icon name="map-pin" [size]="16" /> {{ a.bairro }}, {{ a.cidade }}</p>
          </div>
        </article>

        <section class="card contato" aria-labelledby="contato-titulo">
          <h3 id="contato-titulo">Fale com a academia</h3>
          <p>Apresente-se e combine os detalhes direto pelo WhatsApp: {{ a.telefoneWhatsapp }}</p>
          <a class="btn whatsapp" [href]="linkWhatsapp()" target="_blank" rel="noopener">
            Chamar no WhatsApp
          </a>
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .page { display: flex; flex-direction: column; gap: 1rem; }
    .page > * { width: 100%; max-width: 720px; }
    .perfil { padding: 0; overflow: hidden; }
    .cover { height: 200px; display: grid; place-items: center; background: var(--surface-3); }
    @media (min-width: 768px) { .cover { height: 260px; } }
    .cover img { width: 100%; height: 100%; object-fit: cover; }
    .body { padding: 1.25rem; }
    h2 { margin: 0 0 0.5rem; font-size: 1.5rem; font-weight: 800; }
    .tag { display: inline-block; padding: 0.15rem 0.6rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600;
      color: var(--blue); background: var(--blue-soft); }
    .meta { display: flex; align-items: center; gap: 0.35rem; margin: 0.75rem 0 0; color: var(--text-2); }
    .contato h3 { margin: 0 0 0.25rem; font-size: 1rem; }
    .contato p { margin: 0 0 1rem; color: var(--text-2); font-size: 0.925rem; }
    .whatsapp { width: 100%; background: #25d366; color: #06210f; }
    .whatsapp:hover { background: #1ebe57; }
  `
})
export class ProfessorAcademiaDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly academiaService = inject(AcademiaService);
  private readonly professorService = inject(ProfessorService);

  readonly tipoLabels = TIPO_ESPACO_LABELS;
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly academia = signal<AcademiaDetailResponse | null>(null);

  /** Modalidades do professor logado, para a mensagem dizer o que ele ensina. */
  private readonly minhasModalidades = signal<string[]>([]);

  readonly linkWhatsapp = computed(() => {
    const atual = this.academia();
    const ensino = listarNomes(this.minhasModalidades()) || 'artes marciais';
    return atual
      ? whatsappLink(
          atual.telefoneWhatsapp,
          `Olá! Sou professor de ${ensino}, vi a ${atual.nomeAcademia} no Tatame Connect e gostaria de conversar sobre aulas.`
        )
      : '';
  });

  ngOnInit(): void {
    this.carregar();
    // Sem o perfil, a mensagem diz "artes marciais": o botão não espera por isso.
    this.professorService.getMyProfile().subscribe({
      next: (eu) => this.minhasModalidades.set(eu.modalidades.map((m) => m.modalidadeNome)),
      error: () => undefined
    });
  }

  carregar(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.academiaService.getById(id).subscribe({
      next: (academia) => {
        this.loading.set(false);
        this.academia.set(academia);
      },
      error: (error: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(error.status === 404 ? 'Esta academia não existe mais.' : extractErrorMessage(error));
      }
    });
  }
}

import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AcademiaPublicResponse, TIPO_ESPACO_LABELS, TipoEspacoEnum } from '../../../core/models/academia.models';
import { AcademiaService } from '../../../core/services/academia.service';
import { extractErrorMessage } from '../../../core/utils/api-error';
import { Avatar } from '../../../shared/ui/avatar';
import { Icon } from '../../../shared/ui/icon';
import { PageHeader } from '../../../shared/ui/page-header';
import { StateView } from '../../../shared/ui/state-view';

/** Professor procura academias por nome, cidade e tipo de espaço. */
@Component({
  selector: 'app-professor-academias',
  imports: [ReactiveFormsModule, RouterLink, Avatar, Icon, PageHeader, StateView],
  templateUrl: './academias.html',
  styleUrl: './academias.scss'
})
export class ProfessorAcademias implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly academiaService = inject(AcademiaService);

  readonly tipos = Object.entries(TIPO_ESPACO_LABELS) as [TipoEspacoEnum, string][];
  readonly tipoLabels = TIPO_ESPACO_LABELS;

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly resultados = signal<AcademiaPublicResponse[]>([]);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(0);
  readonly pageSize = 12;
  readonly temFiltro = signal(false);

  readonly resumo = computed(() => {
    const total = this.totalElements();
    return total === 1 ? '1 academia encontrada' : `${total} academias encontradas`;
  });

  readonly filterForm = this.fb.nonNullable.group({
    nome: [''],
    cidade: [''],
    tipoEspaco: ['' as TipoEspacoEnum | '']
  });

  ngOnInit(): void {
    this.buscar(0);
  }

  buscar(page = 0): void {
    const raw = this.filterForm.getRawValue();
    this.temFiltro.set(!!(raw.nome.trim() || raw.cidade.trim() || raw.tipoEspaco));
    this.loading.set(true);
    this.errorMessage.set(null);

    this.academiaService
      .search(
        {
          nome: raw.nome.trim() || undefined,
          cidade: raw.cidade.trim() || undefined,
          tipoEspaco: raw.tipoEspaco || undefined
        },
        page,
        this.pageSize
      )
      .subscribe({
        next: (result) => {
          this.loading.set(false);
          this.resultados.set(result.content);
          this.totalElements.set(result.page.totalElements);
          this.totalPages.set(result.page.totalPages);
          this.page.set(result.page.number);
        },
        error: (error: HttpErrorResponse) => {
          this.loading.set(false);
          this.errorMessage.set(extractErrorMessage(error));
        }
      });
  }

  limpar(): void {
    this.filterForm.reset();
    this.buscar(0);
  }
}

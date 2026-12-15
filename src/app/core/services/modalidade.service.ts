import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ModalidadeCatalogo } from '../models/modalidade.models';

/** Catálogo de modalidades e graduações, buscado uma vez e compartilhado por todas as telas. */
@Injectable({ providedIn: 'root' })
export class ModalidadeService {
  private readonly http = inject(HttpClient);

  readonly catalogo = signal<ModalidadeCatalogo[]>([]);
  readonly erro = signal(false);
  readonly carregado = computed(() => this.catalogo().length > 0);
  private carregando = false;

  /** Busca o catálogo, se ainda não tem. Pode chamar à vontade. */
  carregar(): void {
    if (this.carregado() || this.carregando) {
      return;
    }
    this.carregando = true;
    this.erro.set(false);
    this.http.get<ModalidadeCatalogo[]>(`${environment.apiUrl}/modalidades`).subscribe({
      next: (lista) => {
        this.carregando = false;
        this.catalogo.set(lista);
      },
      error: () => {
        this.carregando = false;
        this.erro.set(true);
      }
    });
  }

  porCodigo(codigo: string): ModalidadeCatalogo | undefined {
    return this.catalogo().find((m) => m.codigo === codigo);
  }
}

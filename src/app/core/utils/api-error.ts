import { HttpErrorResponse } from '@angular/common/http';

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fields?: Record<string, string>;
}

export function extractErrorMessage(error: HttpErrorResponse): string {
  // Sem resposta do servidor: rede caiu, CORS ou API fora do ar.
  if (error.status === 0) {
    return 'Não foi possível falar com o servidor. Verifique sua conexão e tente novamente.';
  }

  const body = error.error as ApiErrorResponse | undefined;

  if (body?.fields && Object.keys(body.fields).length > 0) {
    return Object.values(body.fields).join(' ');
  }

  return body?.message ?? 'Ocorreu um erro inesperado. Tente novamente.';
}

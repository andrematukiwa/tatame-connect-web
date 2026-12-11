import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.models';
import {
  AcademiaDetailResponse,
  AcademiaPublicResponse,
  AcademiaResponse,
  AcademiaSearchFilter,
  AcademiaSignupRequest,
  AcademiaUpdateRequest
} from '../models/academia.models';
import { Page } from '../models/professor.models';

@Injectable({ providedIn: 'root' })
export class AcademiaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/academias`;

  signup(request: AcademiaSignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/signup`, request);
  }

  getMyProfile(): Observable<AcademiaResponse> {
    return this.http.get<AcademiaResponse>(`${this.baseUrl}/me`);
  }

  updateMyProfile(request: AcademiaUpdateRequest): Observable<AcademiaResponse> {
    return this.http.put<AcademiaResponse>(`${this.baseUrl}/me`, request);
  }

  uploadMyPhoto(file: File): Observable<AcademiaResponse> {
    const formData = new FormData();
    formData.append('foto', file);
    return this.http.post<AcademiaResponse>(`${this.baseUrl}/me/foto`, formData);
  }

  /** Busca de academias para o professor logado. */
  search(filter: AcademiaSearchFilter, page = 0, size = 20): Observable<Page<AcademiaPublicResponse>> {
    let params = new HttpParams().set('page', page).set('size', size);
    for (const [key, value] of Object.entries(filter)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<Page<AcademiaPublicResponse>>(this.baseUrl, { params });
  }

  getById(id: string): Observable<AcademiaDetailResponse> {
    return this.http.get<AcademiaDetailResponse>(`${this.baseUrl}/${id}`);
  }
}

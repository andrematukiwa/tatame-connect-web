import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RoleEnum } from '../models/auth.models';

const STORAGE_KEY = 'tatame_auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly currentUser = signal<AuthResponse | null>(readFromStorage());

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, request)
      .pipe(tap((response) => this.setSession(response)));
  }

  setSession(response: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
    this.currentUser.set(response);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.currentUser.set(null);
  }

  getToken(): string | null {
    if (this.sessionExpired()) {
      return null;
    }
    return this.currentUser()?.token ?? null;
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null && !this.sessionExpired();
  }

  /**
   * True when the stored token is past its `exp`. Read-only on purpose (it can run inside
   * templates, where writing signals is not allowed); authGuard clears the stale session.
   */
  sessionExpired(): boolean {
    const token = this.currentUser()?.token;
    if (!token) {
      return false;
    }
    const expiresAt = readTokenExpiration(token);
    return expiresAt !== null && Date.now() >= expiresAt;
  }

  hasRole(role: RoleEnum): boolean {
    return this.currentUser()?.role === role;
  }
}

/** Reads the JWT `exp` claim (seconds) as epoch milliseconds; null if the token can't be decoded. */
function readTokenExpiration(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const exp = (JSON.parse(json) as { exp?: unknown }).exp;
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function readFromStorage(): AuthResponse | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as AuthResponse;
  } catch {
    return null;
  }
}

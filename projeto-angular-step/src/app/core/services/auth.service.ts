import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models';
import { TokenStorage } from '../utils/token-storage';
import { decodeJwt, isTokenExpired } from '../utils/jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = environment.apiUrl;

  private readonly _currentUser = signal<User | null>(TokenStorage.getUser());
  /** Usuário logado (somente leitura). */
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAdmin = computed(() => this._currentUser()?.role === 'admin');

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<unknown>(`${this.apiUrl}/login`, credentials).pipe(
      map(res => this.normalizeAuthResponse(res, credentials.email)),
      tap(res => this.saveSession(res))
    );
  }

  register(data: RegisterRequest): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/registrar`, data);
  }

  getMe(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/usuarios/me`);
  }

  logout(): void {
    TokenStorage.clear();
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return TokenStorage.getToken();
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    if (isTokenExpired(token)) {
      TokenStorage.clear();
      this._currentUser.set(null);
      return false;
    }
    return true;
  }

  private saveSession(res: AuthResponse): void {
    TokenStorage.setToken(res.token);
    TokenStorage.setUser(res.user ?? null);
    this._currentUser.set(res.user ?? null);
  }

  /**
   * A API pode responder com o token puro (string) ou com um objeto
   * contendo token + user. Normaliza para AuthResponse.
   */
  private normalizeAuthResponse(res: unknown, email: string): AuthResponse {
    let token = '';
    let user: Partial<User> | undefined;

    if (typeof res === 'string') {
      token = res;
    } else if (res && typeof res === 'object') {
      const obj = res as Record<string, any>;
      token = obj['token'] ?? obj['accessToken'] ?? obj['access_token'] ?? obj['data']?.token ?? '';
      user = obj['user'] ?? obj['usuario'] ?? obj['data']?.user;
    }

    if (!token) throw new Error('Token não recebido da API');

    // Completa dados do usuário a partir do payload do JWT, se necessário
    const payload = decodeJwt<Record<string, any>>(token) ?? {};
    const merged: User = {
      id: String(user?.id ?? (user as any)?._id ?? payload['id'] ?? payload['_id'] ?? payload['sub'] ?? ''),
      nome: user?.nome ?? payload['nome'] ?? payload['name'] ?? email,
      email: user?.email ?? payload['email'] ?? email,
      role: (user?.role ?? payload['role'] ?? 'user') as User['role']
    };

    return { token, user: merged };
  }
}

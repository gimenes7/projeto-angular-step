import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

export interface LoginDados {
  username: string;
  password: string;
}

export interface LoginResposta {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  role?: string;
  accessToken: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class FormularioAuth {
  private http = inject(HttpClient);

  private api = 'https://dummyjson.com/auth';

  login(dados: LoginDados): Observable<LoginResposta> {
    return this.http
      .post<LoginResposta>(`${this.api}/login`, dados)
      .pipe(tap((res) => localStorage.setItem('token', res.accessToken)));
  }

  getMe(): Observable<LoginResposta> {
    const token = localStorage.getItem('token');
    return this.http.get<LoginResposta>(`${this.api}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

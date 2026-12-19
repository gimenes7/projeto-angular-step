import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Product } from '../models';

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/produtos`;

  list(): Observable<Product[]> {
    return this.http.get<unknown>(this.baseUrl).pipe(
      map(res => {
        const arr = Array.isArray(res) ? res : ((res as any)?.data ?? (res as any)?.produtos ?? []);
        return (arr as any[]).map(p => this.normalize(p));
      })
    );
  }

  /** Busca produtos cujo nome contém o termo (filtro feito no cliente). */
  search(term: string): Observable<Product[]> {
    const t = term.trim().toLowerCase();
    return this.list().pipe(map(list => (t ? list.filter(p => p.nome.toLowerCase().includes(t)) : list)));
  }

  getById(id: string): Observable<Product> {
    return this.http.get<unknown>(`${this.baseUrl}/${id}`).pipe(map(p => this.normalize(this.unwrap(p))));
  }

  create(product: Omit<Product, 'id'>): Observable<Product> {
    return this.http.post<unknown>(this.baseUrl, product).pipe(map(p => this.normalize(this.unwrap(p))));
  }

  update(id: string, product: Partial<Product>): Observable<Product> {
    return this.http.put<unknown>(`${this.baseUrl}/${id}`, product).pipe(map(p => this.normalize(this.unwrap(p))));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  private unwrap(res: unknown): any {
    const obj = res as any;
    return obj?.data ?? obj?.produto ?? obj;
  }

  /** Garante `id` (APIs com MongoDB costumam retornar `_id`) e `preco` numérico. */
  private normalize(p: any): Product {
    return {
      ...p,
      id: String(p?.id ?? p?._id ?? ''),
      preco: Number(p?.preco ?? 0)
    };
  }
}

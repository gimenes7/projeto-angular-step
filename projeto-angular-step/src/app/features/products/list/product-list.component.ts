import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { Product } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ProdutoService } from '../../../core/services/produto.service';
import { CardComponent, HighlightDirective, TruncatePipe } from '../../../shared';
import { ProductFilterComponent } from '../filter/product-filter.component';

@Component({
  selector: 'app-product-list',
  imports: [
    RouterLink,
    CurrencyPipe,
    UpperCasePipe,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    CardComponent,
    HighlightDirective,
    TruncatePipe,
    ProductFilterComponent
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css'
})
export class ProductListComponent {
  private readonly produtoService = inject(ProdutoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly auth = inject(AuthService);

  protected readonly isAdmin = this.auth.isAdmin;
  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly filter = signal('');

  protected readonly filtered = computed(() => {
    const term = this.filter().toLowerCase();
    const list = this.products();
    return term ? list.filter(p => p.nome.toLowerCase().includes(term)) : list;
  });

  protected readonly columns = computed(() =>
    this.isAdmin() ? ['nome', 'preco', 'categoria', 'descricao', 'acoes'] : ['nome', 'preco', 'categoria', 'descricao']
  );

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.produtoService.list().subscribe({
      next: list => {
        this.products.set(list);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(err.status === 0 ? 'Não foi possível conectar à API' : 'Erro ao carregar produtos');
      }
    });
  }

  protected remove(product: Product): void {
    if (!confirm(`Excluir o produto "${product.nome}"?`)) return;
    this.produtoService.delete(product.id).subscribe({
      next: () => {
        this.snackBar.open('Produto excluído com sucesso', 'OK', { duration: 3000 });
        this.load();
      },
      error: () => this.snackBar.open('Erro ao excluir produto', 'OK', { duration: 4000 })
    });
  }
}

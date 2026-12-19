import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Observable } from 'rxjs';

import { Product } from '../../../core/models';
import { ProdutoService } from '../../../core/services/produto.service';
import { ButtonComponent, CardComponent, InputComponent } from '../../../shared';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, MatSnackBarModule, MatProgressSpinnerModule, CardComponent, InputComponent, ButtonComponent],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css'
})
export class ProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly produtoService = inject(ProdutoService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly productId = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    preco: [0, [Validators.required, Validators.min(0)]],
    categoria: ['', [Validators.required]],
    descricao: ['']
  });

  ngOnInit(): void {
    // Detecta o modo pelo paramMap: com id = edição, sem id = criação
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const id = params.get('id');
      this.productId.set(id);
      if (id) this.loadProduct(id);
    });
  }

  protected error(field: 'nome' | 'preco' | 'categoria'): string | null {
    const c = this.form.controls[field];
    if (c.hasError('required')) return 'Campo obrigatório';
    if (c.hasError('min')) return 'O preço não pode ser negativo';
    if (c.hasError('maxlength')) return 'Texto muito longo';
    return null;
  }

  private loadProduct(id: string): void {
    this.loading.set(true);
    this.produtoService.getById(id).subscribe({
      next: product => {
        this.form.patchValue({
          nome: product.nome,
          preco: product.preco,
          categoria: product.categoria,
          descricao: product.descricao ?? ''
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackBar.open('Produto não encontrado', 'OK', { duration: 4000 });
        this.router.navigate(['/products']);
      }
    });
  }

  protected cancel(): void {
    this.router.navigate(['/products']);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: Omit<Product, 'id'> = { ...raw, preco: Number(raw.preco) };
    const id = this.productId();
    const request$: Observable<Product> = id ? this.produtoService.update(id, payload) : this.produtoService.create(payload);

    this.saving.set(true);
    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.snackBar.open(id ? 'Produto atualizado com sucesso' : 'Produto criado com sucesso', 'OK', { duration: 3000 });
        this.router.navigate(['/products']);
      },
      error: () => {
        this.saving.set(false);
        this.snackBar.open('Erro ao salvar produto', 'OK', { duration: 4000 });
      }
    });
  }
}

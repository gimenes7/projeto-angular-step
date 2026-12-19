import { Component, DestroyRef, OnInit, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';

import { Product } from '../../../core/models';
import { ProdutoService } from '../../../core/services/produto.service';
import { AutocompleteWrapperComponent, ButtonComponent } from '../../../shared';

@Component({
  selector: 'app-product-filter',
  imports: [AutocompleteWrapperComponent, ButtonComponent],
  template: `
    <div class="filter">
      <app-autocomplete-wrapper
        class="field"
        label="Filtrar por nome"
        placeholder="Digite o nome do produto"
        [control]="control"
        [options]="suggestions()"
        (selected)="apply()"
        (keyup.enter)="apply()"
      />
      <div class="actions">
        <app-button icon="filter_alt" (clicked)="apply()">Filtrar</app-button>
        <app-button variant="secondary" icon="clear" (clicked)="clear()">Limpar</app-button>
      </div>
    </div>
  `,
  styles: `
    .filter { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .field { flex: 1 1 280px; }
    .actions { display: flex; gap: 8px; }
  `
})
export class ProductFilterComponent implements OnInit {
  private readonly produtoService = inject(ProdutoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly control = new FormControl<string>('', { nonNullable: true });
  protected readonly suggestions = signal<string[]>([]);

  /** Termo aplicado ao filtro (o pai filtra a lista). */
  readonly filterChange = output<string>();

  ngOnInit(): void {
    // Autocomplete: debounce → distinct → switchMap cancela buscas antigas
    this.control.valueChanges
      .pipe(
        map(v => (v ?? '').trim()),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(term =>
          term.length < 1
            ? of<Product[]>([])
            : this.produtoService.search(term).pipe(catchError(() => of<Product[]>([])))
        ),
        map(products => [...new Set(products.map(p => p.nome))].slice(0, 8)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(names => this.suggestions.set(names));
  }

  protected apply(): void {
    this.filterChange.emit(this.control.value.trim());
  }

  protected clear(): void {
    this.control.setValue('');
    this.suggestions.set([]);
    this.filterChange.emit('');
  }
}

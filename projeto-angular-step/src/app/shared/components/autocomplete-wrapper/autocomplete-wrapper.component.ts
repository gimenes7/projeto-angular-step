import { Component, DestroyRef, OnInit, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule } from '@angular/forms';

/**
 * Wrapper do MatAutocomplete: recebe o FormControl e as opções do pai,
 * emite o termo digitado com debounce e a opção escolhida.
 */
@Component({
  selector: 'app-autocomplete-wrapper',
  imports: [MatAutocompleteModule, MatFormFieldModule, MatInputModule, MatIconModule, ReactiveFormsModule],
  template: `
    <mat-form-field appearance="outline" class="full-width" subscriptSizing="dynamic">
      <mat-label>{{ label() }}</mat-label>
      <mat-icon matPrefix>search</mat-icon>
      <input matInput [formControl]="control()" [matAutocomplete]="auto" [placeholder]="placeholder()" />
      <mat-autocomplete #auto="matAutocomplete" [displayWith]="displayWith()" (optionSelected)="onSelected($event)">
        @for (option of options(); track $index) {
          <mat-option [value]="option">{{ displayWith()(option) }}</mat-option>
        } @empty {
          @if (control().value) {
            <mat-option disabled>Nenhum resultado</mat-option>
          }
        }
      </mat-autocomplete>
    </mat-form-field>
  `,
  styles: `
    :host { display: block; }
    .full-width { width: 100%; }
  `
})
export class AutocompleteWrapperComponent<T = string> implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  readonly control = input.required<FormControl<T | string | null>>();
  readonly options = input<T[]>([]);
  readonly label = input('Buscar');
  readonly placeholder = input('');
  readonly debounce = input(300);
  readonly displayWith = input<(value: T | string | null) => string>(v => (v == null ? '' : String(v)));

  /** Termo digitado (com debounce + distinctUntilChanged). */
  readonly search = output<string>();
  readonly selected = output<T>();

  ngOnInit(): void {
    this.control()
      .valueChanges.pipe(
        map(v => (typeof v === 'string' ? v : this.displayWith()(v))),
        debounceTime(this.debounce()),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(term => this.search.emit(term));
  }

  protected onSelected(event: MatAutocompleteSelectedEvent): void {
    this.selected.emit(event.option.value as T);
  }
}

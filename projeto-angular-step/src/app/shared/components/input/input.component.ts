import { Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-input',
  imports: [MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  template: `
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>{{ label() }}</mat-label>
      @if (multiline()) {
        <textarea matInput rows="3" [formControl]="control()" [placeholder]="placeholder()"></textarea>
      } @else {
        <input matInput [type]="type()" [formControl]="control()" [placeholder]="placeholder()" [attr.autocomplete]="autocomplete()" />
      }
      @if (hint()) {
        <mat-hint>{{ hint() }}</mat-hint>
      }
      @if (control().invalid && error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `,
  styles: `
    :host { display: block; }
    .full-width { width: 100%; }
  `
})
export class InputComponent {
  readonly control = input.required<FormControl>();
  readonly label = input('');
  readonly type = input('text');
  readonly placeholder = input('');
  readonly error = input<string | null>(null);
  readonly hint = input<string>();
  readonly multiline = input(false);
  readonly autocomplete = input<string>('off');
}

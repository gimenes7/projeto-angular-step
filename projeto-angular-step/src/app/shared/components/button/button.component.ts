import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

@Component({
  selector: 'app-button',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <button
      [matButton]="appearance()"
      [class]="'app-btn app-btn--' + variant()"
      [type]="type()"
      [disabled]="disabled() || loading()"
      (click)="clicked.emit($event)"
    >
      @if (loading()) {
        <mat-spinner diameter="18" />
      } @else if (icon()) {
        <mat-icon>{{ icon() }}</mat-icon>
      }
      <ng-content />
    </button>
  `,
  styles: `
    :host { display: inline-block; }
    button { width: 100%; }
    mat-spinner { display: inline-block; margin-right: 8px; vertical-align: middle; }
    .app-btn--danger { --mat-button-filled-container-color: var(--mat-sys-error); --mat-button-filled-label-text-color: var(--mat-sys-on-error); }
  `
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly icon = input<string>();
  readonly clicked = output<MouseEvent>();

  protected readonly appearance = computed(() => (this.variant() === 'secondary' ? 'outlined' : 'filled'));
}

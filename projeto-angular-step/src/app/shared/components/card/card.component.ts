import { Component, input } from '@angular/core';
import { MatCardModule } from '../../material/material.exports';

@Component({
  selector: 'app-card',
  imports: [MatCardModule],
  template: `
    <mat-card appearance="outlined">
      @if (title()) {
        <mat-card-header>
          <mat-card-title>{{ title() }}</mat-card-title>
          @if (subtitle()) {
            <mat-card-subtitle>{{ subtitle() }}</mat-card-subtitle>
          }
          <ng-content select="[card-header]" />
        </mat-card-header>
      }
      <mat-card-content>
        <ng-content />
      </mat-card-content>
      <mat-card-actions align="end">
        <ng-content select="[card-actions]" />
      </mat-card-actions>
    </mat-card>
  `,
  styles: `
    :host { display: block; }
    mat-card-content { padding-top: 16px; }
  `
})
export class CardComponent {
  readonly title = input<string>();
  readonly subtitle = input<string>();
}

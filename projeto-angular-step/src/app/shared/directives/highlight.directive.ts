import { Directive, HostListener, computed, input, signal } from '@angular/core';

const DEFAULT_COLOR = 'var(--mat-sys-surface-container-high)';

/** Destaca o elemento ao passar o mouse: <tr appHighlight> ou <tr appHighlight="#eee"> */
@Directive({
  selector: '[appHighlight]',
  host: { '[style.backgroundColor]': 'active() ? bg() : null', '[style.transition]': '"background-color .15s"' }
})
export class HighlightDirective {
  readonly color = input('', { alias: 'appHighlight' });
  protected readonly bg = computed(() => this.color() || DEFAULT_COLOR);
  protected readonly active = signal(false);

  @HostListener('mouseenter') onEnter() { this.active.set(true); }
  @HostListener('mouseleave') onLeave() { this.active.set(false); }
}

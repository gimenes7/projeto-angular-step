import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { HeaderComponent } from '../header/header.component';

/** Template base: header (quando logado) + conteúdo da rota. */
@Component({
  selector: 'app-page-layout',
  imports: [RouterOutlet, HeaderComponent],
  template: `
    @if (auth.currentUser()) {
      <app-header />
    }
    <main class="container">
      <router-outlet />
    </main>
  `,
  styles: `
    .container { max-width: 1200px; margin: 0 auto; padding: 24px 16px; box-sizing: border-box; }
  `
})
export class PageLayoutComponent {
  protected readonly auth = inject(AuthService);
}

import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Redirect raiz → products
  { path: '', redirectTo: '/products', pathMatch: 'full' },

  // Feature AUTH - lazy loaded (carrega apenas quando o usuário acessa /auth/*)
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // Feature PRODUCTS - lazy loaded + protegida por authGuard
  // authGuard roda ANTES de carregar o chunk (se falso, nem baixa o JS)
  {
    path: 'products',
    loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES),
    canActivate: [authGuard]
  },

  // Wildcard - rota não encontrada
  { path: '**', redirectTo: '/products' }
];

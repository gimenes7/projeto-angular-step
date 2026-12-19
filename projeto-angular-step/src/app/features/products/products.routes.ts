import { Routes } from '@angular/router';
import { authGuard, adminGuard } from '../../core/guards';

export const PRODUCTS_ROUTES: Routes = [
  // Lista de produtos - qualquer usuário autenticado
  {
    path: '',
    loadComponent: () => import('./list/product-list.component').then(m => m.ProductListComponent),
    canActivate: [authGuard],
    title: 'Produtos'
  },
  // Criar produto - apenas admin
  {
    path: 'new',
    loadComponent: () => import('./form/product-form.component').then(m => m.ProductFormComponent),
    canActivate: [authGuard, adminGuard],
    title: 'Novo produto'
  },
  // Editar produto - apenas admin, recebe :id via rota
  {
    path: 'edit/:id',
    loadComponent: () => import('./form/product-form.component').then(m => m.ProductFormComponent),
    canActivate: [authGuard, adminGuard],
    title: 'Editar produto'
  }
];

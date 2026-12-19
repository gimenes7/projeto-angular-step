import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

// Guard inline para redirecionar se já logado
const redirectIfLoggedIn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) {
    return router.createUrlTree(['/products']);
  }
  return true;
};

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent),
    canActivate: [redirectIfLoggedIn],
    title: 'Entrar'
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent),
    canActivate: [redirectIfLoggedIn],
    title: 'Criar conta'
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];

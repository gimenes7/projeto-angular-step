import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent, CardComponent, InputComponent } from '../../../shared';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, CardComponent, InputComponent, ButtonComponent],
  templateUrl: './login.component.html',
  styleUrl: '../auth.css'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly registered = signal(history.state?.registered === true);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]]
  });

  protected emailError(): string | null {
    const c = this.form.controls.email;
    if (c.hasError('required')) return 'Informe o email';
    if (c.hasError('email')) return 'Email inválido';
    return null;
  }

  protected senhaError(): string | null {
    const c = this.form.controls.senha;
    if (c.hasError('required')) return 'Informe a senha';
    if (c.hasError('minlength')) return 'A senha deve ter pelo menos 6 caracteres';
    return null;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errorMessage.set(null);
    this.registered.set(false);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/products']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.status === 0 ? 'Não foi possível conectar à API' : err.error?.message ?? err.error?.mensagem ?? 'Email ou senha inválidos'
        );
      }
    });
  }
}

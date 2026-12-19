import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent, CardComponent, InputComponent } from '../../../shared';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ReactiveFormsModule } from '@angular/forms';

/** Validador de grupo: senha === confirmarSenha */
export const senhasIguaisValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const senha = group.get('senha')?.value;
  const confirmar = group.get('confirmarSenha');
  if (!confirmar) return null;

  const mismatch = !!senha && !!confirmar.value && senha !== confirmar.value;
  // Reflete o erro no próprio campo para o mat-error aparecer
  const errors = { ...(confirmar.errors ?? {}) };
  if (mismatch) errors['senhasDiferentes'] = true;
  else delete errors['senhasDiferentes'];
  confirmar.setErrors(Object.keys(errors).length ? errors : null, { emitEvent: false });

  return mismatch ? { senhasDiferentes: true } : null;
};

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatSelectModule, CardComponent, InputComponent, ButtonComponent],
  templateUrl: './register.component.html',
  styleUrl: '../auth.css'
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      nome: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmarSenha: ['', [Validators.required]],
      role: ['user' as 'admin' | 'user', [Validators.required]]
    },
    { validators: senhasIguaisValidator }
  );

  protected error(field: 'nome' | 'email' | 'senha' | 'confirmarSenha'): string | null {
    const c = this.form.controls[field];
    if (c.hasError('required')) return 'Campo obrigatório';
    if (c.hasError('email')) return 'Email inválido';
    if (c.hasError('minlength')) return `Mínimo de ${c.getError('minlength').requiredLength} caracteres`;
    if (c.hasError('senhasDiferentes')) return 'As senhas não conferem';
    return null;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nome, email, senha, role } = this.form.getRawValue();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.auth.register({ nome, email, senha, role }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/auth/login'], { state: { registered: true } });
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.status === 0 ? 'Não foi possível conectar à API' : err.error?.message ?? err.error?.mensagem ?? 'Não foi possível criar a conta'
        );
      }
    });
  }
}

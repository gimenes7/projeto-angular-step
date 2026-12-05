import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { FormularioAuth, LoginDados } from '../../services/formulario-auth';

@Component({
  selector: 'app-formulario',
  imports: [FormsModule],
  templateUrl: './formulario.html',
})
export class Formulario {
  private auth = inject(FormularioAuth);

  private router = inject(Router);

  dados: LoginDados = { username: '', password: '' };
  mensagem = signal('');
  carregando = signal(false);

  enviar(form: NgForm) {
    if (form.invalid) return;
    this.carregando.set(true);
    this.mensagem.set('');

    this.auth.login(this.dados).subscribe({
      next: (res) => {
        this.mensagem.set(`Bem-vindo, ${res.firstName}!`);
        this.carregando.set(false);
        form.resetForm();
        this.router.navigate(['/painel-adm']);
      },
      error: () => {
        this.mensagem.set('Falha no login. Confira usuário e senha.');
        this.carregando.set(false);
      },
    });
  }
}

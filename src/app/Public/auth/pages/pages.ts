import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Core/Service/Auth/auth.service';

@Component({ selector: 'app-pages', imports: [CommonModule, FormsModule, RouterLink], templateUrl: './pages.html', styleUrl: './pages.css' })
export class Pages {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  step = signal(1);
  email = '';
  code = '';
  password = '';
  confirmPassword = '';
  error = '';

  next(): void {
    this.error = '';
    if (this.step() === 1 && !/^\S+@\S+\.\S+$/.test(this.email)) { this.error = 'Ingresa un correo electrónico válido.'; return; }
    if (this.step() === 2 && !/^\d{6}$/.test(this.code)) { this.error = 'Ingresa el código de 6 dígitos.'; return; }
    if (this.step() === 3) {
      if (this.password.length < 8) { this.error = 'La contraseña debe tener al menos 8 caracteres.'; return; }
      if (this.password !== this.confirmPassword) { this.error = 'Las contraseñas no coinciden.'; return; }
      this.auth.login(this.email, this.password);
      this.router.navigate(['/portal']);
      return;
    }
    this.step.update(value => value + 1);
  }

  previous(): void { this.error = ''; this.step.update(value => Math.max(1, value - 1)); }
}

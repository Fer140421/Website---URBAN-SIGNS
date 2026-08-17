import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../Core/Service/Auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  showPassword = false;
  rememberMe = false;
  errorMessage = '';

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.errorMessage = '';
    if (!this.email || this.password.length < 6) {
      this.errorMessage = 'Ingresa un correo válido y una contraseña de al menos 6 caracteres.';
      return;
    }

    this.auth.login(this.email, this.password);
    this.router.navigate(['/portal']);
  }

  loginWithGoogle() {
    this.auth.login('cliente.google@demo.com', 'demo-password');
    this.router.navigate(['/portal']);
  }

  loginWithFacebook() {
    this.auth.login('cliente.facebook@demo.com', 'demo-password');
    this.router.navigate(['/portal']);
  }
}

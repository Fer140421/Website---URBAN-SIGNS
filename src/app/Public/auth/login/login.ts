import { CommonModule } from '@angular/common';
import { Component, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PortalAuthService } from '../../../Core/portal-auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  email = '';
  password = '';
  showPassword = false;
  rememberMe = false;
  errorMessage = '';
  isLoading = false;

  constructor(private readonly auth: PortalAuthService, private readonly router: Router) {
    if (this.isBrowser) {
      this.auth.restoreSession().subscribe(active => {
        if (active) this.router.navigate(['/portal/perfil']);
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Ingresa tu correo y contraseña.';
      return;
    }

    this.isLoading = true;
    this.auth.login(this.email, this.password).pipe(
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: () => this.router.navigate(['/portal/perfil']),
      error: error => this.errorMessage = this.getLoginError(error)
    });
  }

  private getLoginError(error: { status?: number }): string {
    if (error.status === 401 || error.status === 403) {
      return 'Correo o contraseña incorrectos.';
    }
    return 'No pudimos iniciar sesión. Inténtalo nuevamente.';
  }
}

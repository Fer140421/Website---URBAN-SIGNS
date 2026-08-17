import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '../../../Service/Auth/auth.service';

@Component({
  selector: 'app-header-landing',
  imports: [CommonModule, RouterLink],
  templateUrl: './header-landing.html',
  styleUrl: './header-landing.css',
})
export class HeaderLanding {
  private readonly auth = inject(AuthService);
  readonly currentUser = this.auth.currentUser;
 isMobileMenuOpen = false;
  isUserMenuOpen = false;

  constructor(private readonly router: Router) {}

  menuItems = [
    { id: 'inicio', label: 'Inicio' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'portafolio', label: 'Portafolio' },
    { id: 'contacto', label: 'Contacto' }
  ];

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  logout() {
    this.auth.logout();
    this.closeUserMenu();
    this.router.navigate(['/landing/home']);
  }

  scrollTo(section: string) {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest'
      });
    }
    this.closeMobileMenu();
  }
}

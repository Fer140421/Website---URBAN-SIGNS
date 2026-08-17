import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ClientUser } from '../../Models/client-portal.model';

const SESSION_KEY = 'urban-signs-client-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly browser = isPlatformBrowser(this.platformId);

  readonly currentUser = signal<ClientUser | null>(this.readSession());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  login(email: string, _password: string): boolean {
    if (!email.trim()) {
      return false;
    }

    const name = email.split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, character => character.toUpperCase());
    const user: ClientUser = {
      id: 'client-demo-001',
      name: name || 'Cliente Urban Signs',
      email: email.trim(),
      company: 'Cliente particular',
      phone: '+591 70000000',
      initials: this.getInitials(name || 'Cliente Urban Signs')
    };

    this.currentUser.set(user);
    this.persist(user);
    return true;
  }

  register(data: Partial<ClientUser>): ClientUser {
    const name = data.name?.trim() || 'Nuevo cliente';
    const user: ClientUser = {
      id: `client-${Date.now()}`,
      name,
      email: data.email?.trim() || '',
      company: data.company?.trim() || 'Cliente particular',
      phone: data.phone?.trim() || '',
      initials: this.getInitials(name)
    };

    this.currentUser.set(user);
    this.persist(user);
    return user;
  }

  updateProfile(data: Partial<ClientUser>): void {
    const current = this.currentUser();
    if (!current) return;

    const updated = { ...current, ...data };
    updated.initials = this.getInitials(updated.name);
    this.currentUser.set(updated);
    this.persist(updated);
  }

  logout(): void {
    this.currentUser.set(null);
    if (this.browser) {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  private persist(user: ClientUser): void {
    if (this.browser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }
  }

  private readSession(): ClientUser | null {
    if (!this.browser) return null;

    try {
      const stored = localStorage.getItem(SESSION_KEY);
      return stored ? JSON.parse(stored) as ClientUser : null;
    } catch {
      return null;
    }
  }

  private getInitials(name: string): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  }
}

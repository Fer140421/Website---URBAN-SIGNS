import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { ClientUser } from './Models/client-portal.model';
import { API_URL } from './config/api.config';

interface PortalProfileResponse {
  idCliente: number;
  tipoCliente: string;
  nombre: string;
  correo: string;
  telefono: string;
}

@Injectable({ providedIn: 'root' })
export class PortalAuthService {
  private readonly http = inject(HttpClient);
  readonly currentUser = signal<ClientUser | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  login(email: string, password: string): Observable<ClientUser> {
    return this.http.post<void>(`${API_URL}/v1/user/login`, {
      userAcces: email.trim(), passwordAcces: password
    }, { withCredentials: true }).pipe(
      switchMap(() => this.loadProfile()),
      map(user => {
        if (!user) throw new Error('Esta cuenta no tiene acceso al portal de clientes.');
        return user;
      })
    );
  }

  restoreSession(): Observable<boolean> {
    return this.loadProfile().pipe(map(Boolean));
  }

  refreshSession(): Observable<void> {
    return this.http.post<void>(`${API_URL}/users/refresh`, {}, { withCredentials: true });
  }

  clearSession(): void {
    this.currentUser.set(null);
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${API_URL}/users/logout`, {}, { withCredentials: true }).pipe(
      catchError(() => of(void 0)), tap(() => this.clearSession())
    );
  }

  private loadProfile(): Observable<ClientUser | null> {
    return this.http.get<PortalProfileResponse>(`${API_URL}/portal/me`, { withCredentials: true }).pipe(
      map(profile => this.toClientUser(profile)),
      tap(user => this.currentUser.set(user)),
      catchError(() => { this.clearSession(); return of(null); })
    );
  }

  private toClientUser(profile: PortalProfileResponse): ClientUser {
    return {
      id: String(profile.idCliente), name: profile.nombre, email: profile.correo,
      company: profile.tipoCliente === 'Empresa' ? profile.nombre : 'Cliente particular',
      phone: profile.telefono, initials: this.getInitials(profile.nombre)
    };
  }

  private getInitials(name: string): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  }
}

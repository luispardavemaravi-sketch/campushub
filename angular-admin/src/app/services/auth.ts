import { HttpClient } from '@angular/common/http';
import { Injectable, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, map, tap } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { Usuario } from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  readonly usuarioActual = signal<Omit<Usuario, 'password'> | null>(this.leerSesion());
  readonly tokenActual = signal(this.leerToken());

  get estaAutenticado(): boolean {
    return this.usuarioActual() !== null && this.tokenActual() !== null;
  }

  iniciarSesion(correo: string, password: string): Observable<Omit<Usuario, 'password'>> {
    return this.http.post<{ token: string; usuario: Omit<Usuario, 'password'> }>(
      `${API_BASE_URL}/auth/login`,
      { correo: correo.trim().toLowerCase(), password }
    ).pipe(
      map(respuesta => {
        if (respuesta.usuario.rol !== 'admin') throw new Error('Esta cuenta no tiene permisos de administrador.');
        return respuesta;
      }),
      tap(({ usuario, token }) => {
        this.usuarioActual.set(usuario);
        this.tokenActual.set(token);
        if (isPlatformBrowser(this.platformId)) {
          sessionStorage.setItem('sporthub_admin', JSON.stringify(usuario));
          sessionStorage.setItem('sporthub_admin_token', token);
        }
      }),
      map(respuesta => respuesta.usuario)
    );
  }

  cerrarSesion(): void {
    this.usuarioActual.set(null);
    this.tokenActual.set(null);
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.removeItem('sporthub_admin');
      sessionStorage.removeItem('sporthub_admin_token');
    }
  }

  obtenerToken(): string | null {
    return this.tokenActual();
  }

  private leerToken(): string | null {
    return isPlatformBrowser(this.platformId) ? sessionStorage.getItem('sporthub_admin_token') : null;
  }

  private leerSesion(): Omit<Usuario, 'password'> | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const usuario = JSON.parse(sessionStorage.getItem('sporthub_admin') || 'null') as Omit<Usuario, 'password'> | null;
      return usuario?.rol === 'admin' && this.leerToken() ? usuario : null;
    } catch {
      return null;
    }
  }
}

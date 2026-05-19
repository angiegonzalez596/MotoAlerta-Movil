import { Injectable } from '@angular/core';
import {
  Auth,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { authState } from '@angular/fire/auth';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly user$: Observable<User | null>;
  private readonly backendTokenStorageKey = 'ma_backend_access_token';

  constructor(private auth: Auth) {
    this.user$ = authState(this.auth).pipe(
      shareReplay({ bufferSize: 1, refCount: false })
    );
  }

  get currentUser(): User | null {
    return this.auth.currentUser;
  }

  get backendAccessToken(): string | null {
    return localStorage.getItem(this.backendTokenStorageKey);
  }

  async register(email: string, password: string) {
    await createUserWithEmailAndPassword(this.auth, email, password);
    await this.exchangeFirebaseTokenForBackendJwt();
  }

  async login(email: string, password: string) {
    await signInWithEmailAndPassword(this.auth, email, password);
    await this.exchangeFirebaseTokenForBackendJwt();
  }

  async logout() {
    localStorage.removeItem(this.backendTokenStorageKey);
    await signOut(this.auth);
  }

  async exchangeFirebaseTokenForBackendJwt(): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('No hay usuario autenticado en Firebase');

    const idToken = await user.getIdToken();

    let response: Response;
    try {
      response = await fetch(`${environment.apiBaseUrl}/auth/firebase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      });
    } catch {
      throw new Error(
        `No se pudo conectar al backend (${environment.apiBaseUrl}). Verifica que esté ejecutándose y que el puerto sea correcto.`
      );
    }

    if (!response.ok) {
      let message = 'No se pudo autenticar con el backend';
      try {
        const body = await response.json();
        if (body?.message) message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    const data = (await response.json()) as { accessToken?: string };
    if (!data.accessToken) throw new Error('Respuesta inválida del backend');

    localStorage.setItem(this.backendTokenStorageKey, data.accessToken);
    return data.accessToken;
  }
}

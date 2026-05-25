import { Injectable } from '@angular/core';
import {
  Auth,
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from '@angular/fire/auth';
import { FirebaseError } from 'firebase/app';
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
    try {
      await createUserWithEmailAndPassword(this.auth, email, password);
    } catch (e: unknown) {
      throw new Error(this.toUserFriendlyAuthError(e));
    }
    await this.exchangeFirebaseTokenForBackendJwt();
  }

  async login(email: string, password: string) {
    try {
      await signInWithEmailAndPassword(this.auth, email, password);
    } catch (e: unknown) {
      throw new Error(this.toUserFriendlyAuthError(e));
    }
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

  private toUserFriendlyAuthError(error: unknown): string {
    const fallback = error instanceof Error ? error.message : 'No se pudo autenticar';

    if (!(error instanceof FirebaseError)) return fallback;

    switch (error.code) {
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Firebase bloqueó temporalmente este dispositivo/IP. Espera unos minutos y vuelve a intentar.';
      case 'auth/email-already-in-use':
        return 'Ese correo ya está registrado. Intenta iniciar sesión.';
      case 'auth/invalid-email':
        return 'El correo no tiene un formato válido.';
      case 'auth/weak-password':
        return 'La contraseña es muy débil. Usa una más segura.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Correo o contraseña incorrectos.';
      case 'auth/network-request-failed':
        return 'Error de red. Verifica tu conexión a Internet e inténtalo de nuevo.';
      default:
        return fallback;
    }
  }
}

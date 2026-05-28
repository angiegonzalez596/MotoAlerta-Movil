import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { environment } from '../../environments/environment';

export type AppUser = {
  uid: string;
  email: string;
  fullName?: string;
  phone?: string | null;
};

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  readonly user$: Observable<AppUser | null>;

  private readonly backendTokenStorageKey = 'ma_backend_access_token';
  private readonly userStorageKey = 'ma_user';
  private readonly userSubject = new BehaviorSubject<AppUser | null>(null);

  constructor() {
    this.user$ = this.userSubject.asObservable();

    const token = this.backendAccessToken;
    const savedUser = localStorage.getItem(this.userStorageKey);

    if (token && savedUser) {
      this.userSubject.next(JSON.parse(savedUser));
      void this.loadMe();
    }
  }

  get currentUser(): AppUser | null {
    return this.userSubject.value;
  }

  get backendAccessToken(): string | null {
    return localStorage.getItem(this.backendTokenStorageKey);
  }

  async register(email: string, password: string, fullName: string) {
    const data = await this.requestAuth('/auth/register', {
      email,
      password,
      fullName
    });

    this.saveSession(data.accessToken, { email, fullName });

    await this.loadMe();
  }

  async login(email: string, password: string) {
    const data = await this.requestAuth('/auth/login', {
      email,
      password
    });

    this.saveSession(data.accessToken, {
      email,
      fullName: email.split('@')[0]
    });

    await this.loadMe();
  }

  async loadMe(): Promise<AppUser | null> {
    const response = await fetch(`${environment.apiBaseUrl}/users/me`, {
      headers: this.authHeaders()
    });

    if (!response.ok) {
      return this.currentUser;
    }

    const data = await response.json();

    const appUser: AppUser = {
      uid: data.id ?? data.email,
      email: data.email,
      fullName: data.fullName,
      phone: data.phone ?? null
    };

    this.saveUser(appUser);

    return appUser;
  }

  async updateMe(input: {
    fullName?: string;
    phone?: string | null;
  }): Promise<AppUser> {
    const response = await fetch(`${environment.apiBaseUrl}/users/me`, {
      method: 'PATCH',
      headers: {
        ...this.authHeaders(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(input)
    });

    if (!response.ok) {
      throw new Error('No se pudo actualizar el perfil');
    }

    const data = await response.json();

    const appUser: AppUser = {
      uid: data.id ?? data.email,
      email: data.email,
      fullName: data.fullName,
      phone: data.phone ?? null
    };

    this.saveUser(appUser);

    return appUser;
  }

  async logout() {
    localStorage.removeItem(this.backendTokenStorageKey);
    localStorage.removeItem(this.userStorageKey);
    this.userSubject.next(null);
  }

  private async requestAuth(
    path: '/auth/register' | '/auth/login',
    body: Record<string, string>
  ): Promise<{ accessToken: string }> {
    let response: Response;

    try {
      response = await fetch(`${environment.apiBaseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch {
      throw new Error(
        `No se pudo conectar al backend (${environment.apiBaseUrl}). Verifica que esté ejecutándose.`
      );
    }

    if (!response.ok) {
      let message = 'No se pudo autenticar';

      try {
        const errorBody = await response.json();

        if (errorBody?.message) {
          message = Array.isArray(errorBody.message)
            ? errorBody.message.join(', ')
            : errorBody.message;
        }
      } catch {
        // ignore
      }

      throw new Error(message);
    }

    const data = (await response.json()) as { accessToken?: string };

    if (!data.accessToken) {
      throw new Error('Respuesta inválida del backend');
    }

    return { accessToken: data.accessToken };
  }

  private saveSession(accessToken: string, user: Omit<AppUser, 'uid'>) {
    const appUser = {
      uid: user.email,
      ...user
    };

    localStorage.setItem(this.backendTokenStorageKey, accessToken);
    this.saveUser(appUser);
  }

  private saveUser(user: AppUser) {
    localStorage.setItem(this.userStorageKey, JSON.stringify(user));
    this.userSubject.next(user);
  }

  private authHeaders(): HeadersInit {
    const token = this.backendAccessToken;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}
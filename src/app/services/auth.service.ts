// src/app/services/auth.service.ts
import { Injectable, inject, signal, computed } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { tap, catchError, switchMap, finalize } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
}

export interface RefreshResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http         = inject(HttpClient);

  private apiUrl       = 'http://localhost:8000/api';
  private authTokenKey = 'authToken';

  // Signaux et état
  private currentTokenSignal = signal<string | null>(this.loadToken());
  public  currentUserSignal  = signal<User | null>(null);
  public  isAuthenticated    = computed(() => !!this.currentTokenSignal());

  // --- Token storage helpers ---
  private loadToken(): string | null {
    return localStorage.getItem(this.authTokenKey);
  }

  private saveToken(token: string) {
    this.currentTokenSignal.set(token);
    localStorage.setItem(this.authTokenKey, token);
  }

  private clearAuth() {
    localStorage.removeItem(this.authTokenKey);
    this.currentTokenSignal.set(null);
    this.currentUserSignal.set(null);
  }

  // --- HTTP helpers ---
  private authHeaders(): HttpHeaders {
    const headers = new HttpHeaders({ Accept: 'application/json' });
    const token   = this.currentTokenSignal();
    return token ? headers.set('Authorization', `Bearer ${token}`) : headers;
  }

  private handleError(err: HttpErrorResponse) {
    if (err.status === 401) {
      this.clearAuth();
    } else {
      console.error('API Error', err);
    }
    return throwError(() => err);
  }

  // --- API methods ---
  public getToken(): string | null {
    return this.currentTokenSignal();
  }

  login(credentials: { email: string; password: string }): Observable<User> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(
        tap(res => this.saveToken(res.token)),
        switchMap(() => this.me()),
        catchError(err => this.handleError(err))
      );
  }

  me(): Observable<User> {
    return this.http
      .get<User>(`${this.apiUrl}/me`, { headers: this.authHeaders() })
      .pipe(
        tap(user => this.currentUserSignal.set(user)),
        catchError(err => this.handleError(err))
      );
  }

  refresh(): Observable<RefreshResponse> {
    return this.http
      .post<RefreshResponse>(
        `${this.apiUrl}/refresh`,
        {},
        { headers: this.authHeaders() }
      )
      .pipe(
        tap(res => this.saveToken(res.token)),
        catchError(err => this.handleError(err))
      );
  }

  logout(): Observable<unknown> {
    const call$ = this.getToken()
      ? this.http
        .post(`${this.apiUrl}/logout`, {}, { headers: this.authHeaders() })
        .pipe(catchError(() => of(null)))
      : of(null);

    return call$.pipe(
      finalize(() => this.clearAuth())
    );
  }

  checkAuthStatus(): Observable<User | null> {
    if (!this.getToken()) {
      return of(null);
    }
    const u = this.currentUserSignal();
    return u ? of(u) : this.me().pipe(catchError(() => of(null)));
  }

  getCurrentUser(): User | null {
    return this.currentUserSignal();
  }
}

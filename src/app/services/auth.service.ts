import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, tap, finalize } from 'rxjs/operators';
import { Router } from '@angular/router';

// --- Interfaces ---
export interface User {
  id: number;
  name: string;
  email: string;
  // role?: RoleUser; // On pourra adapter ici plus tard si nécessaire
}

export interface LoginResponse {
  token: string;
  user?: User;
}

export interface RefreshResponse {
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // TODO: Externaliser dans les fichiers environment.ts
  private apiUrl = 'http://localhost:8000/api';

  private readonly authTokenKey = 'authToken';

  private currentToken = signal<string | null>(this.getTokenFromStorage());
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => !!this.currentToken() && !!this.currentUser());

  private getTokenFromStorage(): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return localStorage.getItem(this.authTokenKey);
    }
    return null;
  }

  private saveToken(token: string): void {
    this.currentToken.set(token);
    localStorage.setItem(this.authTokenKey, token);
  }

  private removeToken(): void {
    localStorage.removeItem(this.authTokenKey);
    this.currentToken.set(null);
    this.currentUser.set(null);
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.currentToken();
    if (!token) {
      return new HttpHeaders({'Accept': 'application/json'});
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });
  }

  private performLogoutCleanup(): void {
    this.removeToken();
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 401) {
      this.performLogoutCleanup();
      this.router.navigate(['/login']);
    } else {
      console.error(`Backend error ${error.status}: `, error.error);
    }
    return throwError(() => new Error('An error occurred. Please try again.'));
  }

  login(credentials: { email: string, password: string }): Observable<LoginResponse> {
    const loginUrl = `${this.apiUrl}/login`;
    return this.http.post<LoginResponse>(loginUrl, credentials).pipe(
      tap(response => {
        this.saveToken(response.token);
        if (response.user) {
          this.currentUser.set(response.user);
        }
        // (pour debug): appeler this.me().subscribe() si user non retourné au login
      }),
      catchError(this.handleError.bind(this))
    );
  }

  me(): Observable<User> {
    const meUrl = `${this.apiUrl}/me`;
    const headers = this.getAuthHeaders();
    if (!this.currentToken()) {
      return throwError(() => new Error('No token found.'));
    }
    return this.http.get<User>(meUrl, { headers }).pipe(
      tap(user => {
        this.currentUser.set(user);
      }),
      catchError(this.handleError.bind(this))
    );
  }

  refresh(): Observable<RefreshResponse> {
    const refreshUrl = `${this.apiUrl}/refresh`;
    const headers = this.getAuthHeaders();
    if (!this.currentToken()) {
      return throwError(() => new Error('No token for refresh.'));
    }
    return this.http.post<RefreshResponse>(refreshUrl, {}, { headers }).pipe(
      tap(response => {
        this.saveToken(response.token);
      }),
      catchError(this.handleError.bind(this))
    );
  }

  logout(): Observable<any> {
    const logoutUrl = `${this.apiUrl}/logout`;
    const headers = this.getAuthHeaders();
    const apiCall = this.currentToken()
      ? this.http.post(logoutUrl, {}, { headers }).pipe(catchError(error => {
        console.warn('Server logout failed, proceeding with client cleanup.', error);
        return of(null);
      }))
      : of(null);

    return apiCall.pipe(
      finalize(() => {
        this.performLogoutCleanup();
        this.router.navigate(['/login']);
      })
    );
  }

  checkAuthStatus(): Observable<User | null> {
    const token = this.currentToken();
    if (token) {
      return this.me().pipe(
        catchError(() => {
          this.performLogoutCleanup();
          return of(null);
        })
      );
    } else {
      return of(null);
    }
  }
}

import { Injectable, inject, signal, computed } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, tap, finalize, switchMap } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http         = inject(HttpClient);
  private apiUrl       = 'http://localhost:8000/api';
  private authTokenKey = 'authToken';

  private tokenSignal = signal<string | null>(this.loadToken());
  public  userSignal  = signal<User | null>(null);
  public  isAuthenticated = computed(() => !!this.tokenSignal());

  constructor() {
    if (this.tokenSignal()) {
      this.me().subscribe({ error: () => this.clearAuth() });
    }
  }

  private loadToken(): string | null {
    return localStorage.getItem(this.authTokenKey);
  }

  private saveToken(token: string) {
    this.tokenSignal.set(token);
    localStorage.setItem(this.authTokenKey, token);
  }

  private clearAuth() {
    localStorage.removeItem(this.authTokenKey);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
  }

  private authHeaders(): HttpHeaders {
    const headers = new HttpHeaders({ Accept: 'application/json' });
    const t = this.tokenSignal();
    return t ? headers.set('Authorization', `Bearer ${t}`) : headers;
  }

  private handleError(err: HttpErrorResponse) {
    if (err.status === 401) this.clearAuth();
    else console.error('API Error', err);
    return throwError(() => err);
  }

  /** Pour l’intercepteur */
  public getToken(): string | null {
    return this.tokenSignal();
  }

  /**
   * Inscription :
   * POST /api/clients avec les clés attendues par la validation Laravel
   */
  register(payload: {
    nom: string;
    prenom: string;
    email_contact: string;  // dans le formulaire, on utilise ce nom
    telephone: string;
    adresse: string;
    ville: string;
    code_postal: string;
    pays: string;
    date_naissance?: string;
  }): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/clients`, {
        nom: payload.nom,
        prenom: payload.prenom,
        adresse: payload.adresse,
        code_postal: payload.code_postal,
        ville: payload.ville,
        pays: payload.pays,
        telephone: payload.telephone,
        email: payload.email_contact,
        date_naissance: payload.date_naissance
      })
      .pipe(
        catchError(err => this.handleError(err))
      );
  }

  /** Connexion + récupération de /me */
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
        tap(u => this.userSignal.set(u)),
        catchError(err => this.handleError(err))
      );
  }

  logout(): Observable<unknown> {
    const call$ = this.getToken()
      ? this.http.post(`${this.apiUrl}/logout`, {}, { headers: this.authHeaders() })
        .pipe(catchError(() => of(null)))
      : of(null);

    return call$.pipe(finalize(() => this.clearAuth()));
  }

  checkAuthStatus(): Observable<User | null> {
    if (!this.getToken()) return of(null);
    const u = this.userSignal();
    return u ? of(u) : this.me().pipe(catchError(() => of(null)));
  }

  public getCurrentUser(): User | null {
    return this.userSignal();
  }
}

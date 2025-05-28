import { Injectable, inject, signal, computed } from '@angular/core';
import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import {
  map,
  switchMap,
  tap,
  catchError,
  Observable,
  throwError
} from 'rxjs';
import { Reservation } from '../models/reservation.model';
import { AuthService } from './auth.service';

export interface Client {
  id_client: number;
  id_user?: number;
  nom: string;
  prenom: string;
  email_contact?: string;
  telephone?: string;
  date_naissance?: string;
  num_permis?: string;
  date_delivrance_permis?: string;
  pays_delivrance_permis?: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  adresse_facturation?: string;
  code_postal_facturation?: string;
  ville_facturation?: string;
  pays_facturation?: string;
  locations?: Reservation[];
}

export interface ClientPhases {
  nom: string;
  prenom: string;
  adresse: string;
  code_postal: string;
  ville: string;
  pays: string;
  telephone: string;
  email_contact: string;
  date_naissance: string;
  numero_permis: string;
  date_permis: string;
  pays_permis: string;
  adresse_facturation: string;
  code_postal_facturation: string;
  ville_facturation: string;
  pays_facturation: string;
  mot_de_passe: string;
}

@Injectable({ providedIn: 'root' })
export class ClientService {
  private http        = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl      = 'http://localhost:8000/api';

  private clientConnecte = signal<Client | null>(null);
  readonly clientData   = computed(() => this.clientConnecte());

  /** Construit les headers avec Bearer token si présent */
  private authHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    let headers = new HttpHeaders({ 'Accept': 'application/json' });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  getAllClients(): Observable<{ clients: Client[] }> {
    return this.http.get<{ clients: Client[] }>(
      `${this.apiUrl}/clients`,
      { headers: this.authHeaders() }
    );
  }

  getClientById(id: number): Observable<{ client: Client }> {
    return this.http.get<{ client: Client }>(
      `${this.apiUrl}/clients/${id}`,
      { headers: this.authHeaders() }
    );
  }

  getClientByUserId(userId: number): Observable<Client | undefined> {
    return this.getAllClients().pipe(
      map(res => res.clients.find(c => c.id_user === userId))
    );
  }

  createClient(data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.post<{ client: Client }>(
      `${this.apiUrl}/clients`,
      data,
      { headers: this.authHeaders() }
    );
  }

  updateClient(id: number, data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.put<{ client: Client }>(
      `${this.apiUrl}/clients/${id}`,
      data,
      { headers: this.authHeaders() }
    );
  }

  deleteClient(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/clients/${id}`,
      { headers: this.authHeaders() }
    );
  }

  updateConductorInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/clients/${id}/conducteur`,
      data,
      { headers: this.authHeaders() }
    );
  }

  updateFacturationInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/clients/${id}/facturation`,
      data,
      { headers: this.authHeaders() }
    );
  }

  createAuthUser(
    id: number,
    payload: { email: string; mot_de_passe: string }
  ): Observable<{
    message: string;
    user: any;
    client: Client;
    token: string;
  }> {
    return this.http.post<{
      message: string;
      user: any;
      client: Client;
      token: string;
    }>(
      `${this.apiUrl}/clients/${id}/auth`,
      payload,
      { headers: this.authHeaders() }
    );
  }

  registerFullClient(data: ClientPhases): Observable<any> {
    return this.http.post<{ client: { id_client: number } }>(
      `${this.apiUrl}/clients`,
      {
        nom: data.nom,
        prenom: data.prenom,
        adresse: data.adresse,
        code_postal: data.code_postal,
        ville: data.ville,
        pays: data.pays,
        telephone: data.telephone,
        email: data.email_contact,
        date_naissance: data.date_naissance
      }
    ).pipe(
      switchMap(resp1 => {
        const id = resp1.client.id_client;
        return this.http.post<{ token: string }>(
          `${this.apiUrl}/clients/${id}/auth`,
          {
            email: data.email_contact,
            mot_de_passe: data.mot_de_passe
          }
        ).pipe(
          switchMap(resp2 => {
            const headers = new HttpHeaders({
              'Authorization': `Bearer ${resp2.token}`,
              'Accept':        'application/json'
            });
            return this.http.post(
              `${this.apiUrl}/clients/${id}/conducteur`,
              {
                date_naissance: data.date_naissance,
                numero_permis:  data.numero_permis,
                date_permis:    data.date_permis,
                pays_permis:    data.pays_permis
              },
              { headers }
            ).pipe(
              switchMap(() =>
                this.http.post(
                  `${this.apiUrl}/clients/${id}/facturation`,
                  {
                    adresse_de_facturation: data.adresse_facturation,
                    code_postal:            data.code_postal_facturation,
                    ville:                  data.ville_facturation,
                    pays:                   data.pays_facturation
                  },
                  { headers }
                )
              )
            );
          })
        );
      })
    );
  }

  getAuthenticatedClient(): Observable<Client> {
    return this.http.get<{ client: Client }>(
      `${this.apiUrl}/client`,
      { headers: this.authHeaders() }
    ).pipe(
      map(resp => resp.client),
      tap(client => this.clientConnecte.set(client)),
      catchError(err => {
        console.error('Erreur récupération client connecté', err);
        return throwError(() => err);
      })
    );
  }
}

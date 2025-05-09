// src/app/services/client.service.ts

import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, tap, catchError, Observable, throwError } from 'rxjs';
import { Reservation } from '../models/reservation.model';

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

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api';

  /** Signal qui garde en mémoire le client authentifié */
  private clientConnecte = signal<Client | null>(null);

  /** computed qui expose le client authentifié */
  readonly clientData = computed(() => this.clientConnecte());

  /**
   * Récupère tous les clients
   */
  getAllClients(): Observable<{ clients: Client[] }> {
    return this.http.get<{ clients: Client[] }>(`${this.apiUrl}/clients`);
  }

  /**
   * Récupère un client par son ID
   */
  getClientById(id: number): Observable<{ client: Client }> {
    return this.http.get<{ client: Client }>(`${this.apiUrl}/clients/${id}`);
  }

  /**
   * Récupère un client par l'ID de l'utilisateur
   * (utilisé par CreateReservationComponent)
   */
  getClientByUserId(userId: number): Observable<Client | undefined> {
    return this.getAllClients().pipe(
      map(res => res.clients.find(c => c.id_user === userId))
    );
  }

  /**
   * Crée un client
   */
  createClient(data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.post<{ client: Client }>(`${this.apiUrl}/clients`, data);
  }

  /**
   * Met à jour un client
   */
  updateClient(id: number, data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.put<{ client: Client }>(`${this.apiUrl}/clients/${id}`, data);
  }

  /**
   * Supprime un client
   */
  deleteClient(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/clients/${id}`);
  }

  /**
   * Met à jour les infos du conducteur associé
   */
  updateConductorInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/clients/${id}/conducteur`, data);
  }

  /**
   * Met à jour les infos de facturation
   */
  updateFacturationInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/clients/${id}/facturation`, data);
  }

  /**
   * Crée un compte utilisateur pour un client existant
   */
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
    }>(`${this.apiUrl}/clients/${id}/auth`, payload);
  }

  /**
   * Récupère le client actuellement authentifié via GET /api/client
   * correspond à Route::get('/client', [ClientController::class, 'showAuthenticatedClient'])
   */
  getAuthenticatedClient(): Observable<Client> {
    const token = localStorage.getItem('authToken') || '';
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept':        'application/json'
    });

    return this.http
      .get<{ client: Client }>(`${this.apiUrl}/client`, { headers })
      .pipe(
        map(resp => resp.client),
        tap(client => this.clientConnecte.set(client)),
        catchError(err => {
          console.error('Erreur récupération client connecté', err);
          return throwError(() => err);
        })
      );
  }
}

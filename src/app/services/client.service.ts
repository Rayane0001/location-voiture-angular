import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {map, Observable} from 'rxjs';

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
}

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api/clients';

  getAllClients(): Observable<{ clients: Client[] }> {
    return this.http.get<{ clients: Client[] }>(this.apiUrl);
  }

  getClientById(id: number): Observable<{ client: Client }> {
    return this.http.get<{ client: Client }>(`${this.apiUrl}/${id}`);
  }

  createClient(data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.post<{ client: Client }>(this.apiUrl, data);
  }

  updateClient(id: number, data: Partial<Client>): Observable<{ client: Client }> {
    return this.http.put<{ client: Client }>(`${this.apiUrl}/${id}`, data);
  }

  getClientByUserId(userId: number): Observable<Client | undefined> {
    return this.getAllClients().pipe(
      map(res => res.clients.find(c => c.id_user === userId))
    );
  }

  deleteClient(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  updateConductorInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${id}/conducteur`, data);
  }

  updateFacturationInfo(id: number, data: any): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${id}/facturation`, data);
  }

  /**
   * Crée un compte utilisateur pour un client existant
   * Correspond à POST /api/clients/{id}/auth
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
    }>(`${this.apiUrl}/${id}/auth`, payload);
  }
}

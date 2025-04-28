import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Client {
  id_client: number;
  id_user?: number;
  nom: string;
  prenom: string;
  telephone: string;
  date_naissance?: string;
  num_permis?: string;
  date_delivrance_permis?: string;
  pays_delivrance_permis?: string;
  adresse_facturation?: string;
  code_postal_facturation?: string;
  ville_facturation?: string;
  pays_facturation?: string;
  email_contact?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api';

  /** Étape 1 : création client */
  registerClient(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/clients`, data);
  }

  /** Étape conducteur */
  updateConductorInfo(id: number, data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/clients/${id}/conducteur`, data);
  }

  /** Étape facturation */
  updateFacturationInfo(id: number, data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/clients/${id}/facturation`, data);
  }

  /** Liste des clients */
  getAllClients(): Observable<{ clients: Client[] }> {
    return this.http.get<{ clients: Client[] }>(`${this.apiUrl}/clients`);
  }

  /** Détails d’un client par ID */
  getClientById(id: number): Observable<Client> {
    return this.http
      .get<{ client: Client }>(`${this.apiUrl}/clients/${id}`)
      .pipe(map(response => response.client));
  }

  /** Mise à jour d’un client existant */
  updateClient(id: number, data: Partial<Client>): Observable<Client> {
    return this.http
      .put<{ client: Client }>(`${this.apiUrl}/clients/${id}`, data)
      .pipe(map(res => res.client));
  }
}

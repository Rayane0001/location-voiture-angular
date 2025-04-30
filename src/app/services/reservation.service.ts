import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Reservation } from '../models/reservation.model';

interface DetailResponse {
  message: string;
  reservation: Reservation;
}

interface ListResponse {
  message: string;
  reservations: Reservation[];
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/reservations';

  /**
   * Récupère une réservation par son ID
   * (l’API renvoie { message, reservation })
   */
  getById(id: number): Observable<Reservation> {
    return this.http
      .get<DetailResponse>(`${this.base}/${id}`)
      .pipe(map(resp => resp.reservation));
  }

  /**
   * Met à jour une réservation existante.
   * L’API renvoie { message, reservation } mais ici on ignore le corps.
   */
  update(id: number, data: Partial<Reservation>): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, data);
  }

  /**
   * Supprime une réservation.
   * Retourne simplement le code HTTP.
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /**
   * Récupère la liste des réservations, avec filtres facultatifs.
   * - client → client_id (filtre par ID de client)
   * - agence → agence_id (filtre par agence de départ)
   * - voiture → voiture_id (filtre par véhicule)
   */
  getAll(filters?: {
    client?: number;
    agence?: number;
    voiture?: number;
  }): Observable<Reservation[]> {
    let params = new HttpParams();

    if (filters?.client != null) {
      params = params.set('client_id', filters.client.toString());
    }
    if (filters?.agence != null) {
      params = params.set('agence_id', filters.agence.toString());
    }
    if (filters?.voiture != null) {
      params = params.set('voiture_id', filters.voiture.toString());
    }

    return this.http
      .get<ListResponse>(this.base, { params })
      .pipe(map(resp => resp.reservations));
  }
}

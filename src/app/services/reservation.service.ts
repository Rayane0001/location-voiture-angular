import { Injectable, inject } from '@angular/core';
import { HttpClient }          from '@angular/common/http';
import { Observable }          from 'rxjs';

import { Reservation }         from '../models/reservation.model';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/reservations';

  /** Récupère une réservation par son ID */
  getById(id: number): Observable<Reservation> {
    // l'API renvoie { message, reservation }
    return this.http.get<{ reservation: Reservation }>(`${this.base}/${id}`)
      .pipe(map(resp => resp.reservation));
  }

  /** Met à jour la réservation */
  update(id: number, data: Partial<Reservation>): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, data);
  }

  /** Supprime la réservation */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /** Récupère toutes les réservations, avec filtres facultatifs */
  getAll(filters?: { client?: string; agence?: number; voiture?: number; }): Observable<Reservation[]> {
    const params: any = {};
    if (filters?.client)  params.nom_prenom = filters.client;
    if (filters?.agence)  params.agence_id = filters.agence;
    if (filters?.voiture) params.voiture_id = filters.voiture;
    return this.http.get<{ reservations: Reservation[] }>(this.base, { params })
      .pipe(map(resp => resp.reservations));
  }
}

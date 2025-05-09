import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Reservation, RetraitPayload, RetraitResponse, RetourResponse } from '../models/reservation.model';

interface DetailResponse {
  message: string;
  reservation: Reservation;
}

interface ListResponse {
  message: string;
  reservations: Reservation[];
}

interface CancelResponse {
  message: string;
  reservation: Reservation;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/reservations';

  /** Récupère une réservation par son ID */
  getById(id: number): Observable<Reservation> {
    return this.http
      .get<DetailResponse>(`${this.base}/${id}`)
      .pipe(map(resp => resp.reservation));
  }

  /** Met à jour une réservation */
  update(id: number, data: Partial<Reservation>): Observable<void> {
    return this.http.put<void>(`${this.base}/${id}`, data);
  }

  /**
   * Annule une réservation (business endpoint)
   * POST /api/reservations/annule/{id}
   */
  cancel(id: number): Observable<CancelResponse> {
    return this.http.post<CancelResponse>(
      `${this.base}/annule/${id}`,
      {}
    );
  }

  /**
   * (Optionnel) Supprime une réservation via DELETE REST
   * Vous pouvez le conserver ou l’enlever si vous n’en avez plus besoin
   */
  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }

  /** Liste des réservations, filtres client et agence seulement */
  getAll(filters?: { client?: number; agence?: number }): Observable<Reservation[]> {
    let params = new HttpParams();
    if (filters?.client != null) {
      params = params.set('client_id', filters.client.toString());
    }
    if (filters?.agence != null) {
      params = params.set('agence_id', filters.agence.toString());
    }
    return this.http
      .get<ListResponse>(this.base, { params })
      .pipe(map(resp => resp.reservations));
  }

  /** Crée une nouvelle réservation */
  create(data: any): Observable<{ message: string; reservation: Reservation }> {
    return this.http.post<{ message: string; reservation: Reservation }>(this.base, data);
  }

  /** Téléchargement du PDF de retour */
  downloadRetour(id: number): Observable<Blob> {
    return this.http.get(
      `${this.base}/${id}/retour`,
      { responseType: 'blob' }
    );
  }

  /** Téléchargement du PDF de facture */
  downloadInvoice(id: number): void {
    window.open(`${this.base}/${id}/invoice`, '_blank');
  }

  /** Enregistre le retour du véhicule */
  postRetour(id: number, data: {
    date_retour: string;
    kilometrage: number;
    niveau_essence: number;
    etat_exterieur: string;
    etat_interieur: string;
    commentaire?: string;
  }): Observable<RetourResponse> {
    return this.http.post<RetourResponse>(
      `${this.base}/${id}/retour`,
      data
    ).pipe(
      map(response => {
        // Si un PDF est généré, on retourne l'URL pour l'afficher ou le télécharger
        return {
          message: response.message,
          pdf_link: response.pdf_link || null  // On s'assure que pdf_link peut être nul
        };
      })
    );
  }

  /** Enregistre le retrait du véhicule */
  withdraw(id: number, data: RetraitPayload): Observable<RetraitResponse> {
    return this.http.post<RetraitResponse>(
      `${this.base}/${id}/retrait`,
      data
    ).pipe(
      map(response => {
        return {
          message: response.message,
          retrait: response.retrait,
          pdf_url: response.pdf_url || null  // S'assurer que pdf_url peut être nul si non disponible
        };
      })
    );
  }

}

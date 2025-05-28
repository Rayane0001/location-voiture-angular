import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// Importez les modèles existants, y compris la nouvelle interface VoitureListResponseItem
import {
  Reservation,
  RetraitPayload,
  RetraitResponse,
  RetourResponse,
  Voiture, // Importez le modèle Voiture (pour getById)
  Option,    // Importez le modèle Option
  Garantie,   // Importez le modèle Garantie
  VoitureListResponseItem // Importez la nouvelle interface pour la liste
} from '../models/reservation.model';


// --- Interfaces spécifiques pour les réponses de liste ---
// Ces interfaces décrivent la structure exacte des réponses API pour chaque liste
interface OptionsListResponse {
  message: string;
  options: Option[]; // La clé 'options' contient spécifiquement un tableau d'Option
}

interface VoituresListResponse {
  message: string;
  voitures: VoitureListResponseItem[]; // La clé 'voitures' contient un tableau de VoitureListResponseItem
}

interface GarantiesListResponse {
  message: string;
  garanties: Garantie[]; // La clé 'garanties' contient spécifiquement un tableau de Garantie
}
// --- Fin Interfaces spécifiques ---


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

  // URL de base pour les endpoints génériques de l'API (voitures, options, garanties)
  private apiBase = 'http://localhost:8000/api';
  // URL de base pour les endpoints spécifiques aux réservations
  private reservationsBase = 'http://localhost:8000/api/reservations';


  /** Récupère une réservation par son ID */
  getById(id: number): Observable<Reservation> {
    return this.http
      .get<DetailResponse>(`${this.reservationsBase}/${id}`)
      .pipe(map(resp => resp.reservation));
  }

  /** Met à jour une réservation */
  update(id: number, data: {
    id_client: number | null;
    id_voiture_reservee: number | string | null;
    id_garantie: number | string | null;
    date_debut: string | null;
    date_fin: string | null;
    liste_options: number[]
  }): Observable<void> {
    return this.http.put<void>(`${this.reservationsBase}/${id}`, data);
  }

  /**
   * Annule une réservation (business endpoint)
   */
  cancel(id: number): Observable<CancelResponse> {
    return this.http.post<CancelResponse>(
      `${this.reservationsBase}/annule/${id}`,
      {}
    );
  }

  /**
   * (Optionnel) Supprime une réservation via DELETE REST
   */
  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.reservationsBase}/${id}`);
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
      .get<ListResponse>(this.reservationsBase, { params })
      .pipe(map(resp => resp.reservations));
  }

  /** Crée une nouvelle réservation */
  create(data: any): Observable<{ message: string; reservation: Reservation }> {
    return this.http.post<{ message: string; reservation: Reservation }>(this.reservationsBase, data);
  }

  /** Téléchargement du PDF de retour */
  downloadRetour(id: number): Observable<Blob> {
    return this.http.get(
      `${this.reservationsBase}/${id}/retour`,
      { responseType: 'blob' }
    );
  }

  /** Téléchargement du PDF de facture */
  downloadInvoice(id: number): void {
    window.open(`${this.reservationsBase}/${id}/invoice`, '_blank');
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
      `${this.reservationsBase}/${id}/retour`,
      data
    ).pipe(
      map(response => {
        return {
          message: response.message,
          pdf_link: response.pdf_link || null
        };
      })
    );
  }

  /** Enregistre le retrait du véhicule */
  withdraw(id: number, data: RetraitPayload): Observable<RetraitResponse> {
    return this.http.post<RetraitResponse>(
      `${this.reservationsBase}/${id}/retrait`,
      data
    ).pipe(
      map(response => {
        return {
          message: response.message,
          retrait: response.retrait,
          pdf_url: response.pdf_url || null
        };
      })
    );
  }


  // --- NOUVELLES MÉTHODES POUR CHARGER LES LISTES (utilisant les modèles existants ou spécifiques) ---

  /** Récupère la liste des options */
  // Utilise l'interface spécifique OptionsListResponse
  getOptions(): Observable<Option[]> {
    return this.http.get<OptionsListResponse>(`${this.apiBase}/options`).pipe(
      map(response => response.options || []) // Extraire le tableau sous la clé 'options'
    );
  }

  /** Récupère la liste des voitures */
  // Utilise l'interface spécifique VoituresListResponse
  getVehicles(): Observable<VoitureListResponseItem[]> {
    return this.http.get<VoituresListResponse>(`${this.apiBase}/voitures`).pipe(
      map(response => response.voitures || []) // Extraire le tableau sous la clé 'voitures'
    );
  }

  /** Récupère la liste des garanties */
  // Utilise l'interface spécifique GarantiesListResponse
  getGuarantees(): Observable<Garantie[]> {
    return this.http.get<GarantiesListResponse>(`${this.apiBase}/garanties`).pipe(
      map(response => response.garanties || []) // Extraire le tableau sous la clé 'garanties'
    );
  }

  // --- FIN NOUVELLES MÉTHODES ---

}

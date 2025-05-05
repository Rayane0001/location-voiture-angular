import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Voiture } from '../models/voiture.model';

interface VoitureDetailResponse {
  message: string;
  voiture: Voiture;
}

interface VoitureListResponse {
  message: string;
  voitures: Voiture[];
}

@Injectable({
  providedIn: 'root'
})
export class VoitureService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/voitures';

  /** Récupère la liste des voitures (éventuellement avec filtre par agence) */
  getAll(filters?: { agence?: number }): Observable<Voiture[]> {
    let params = new HttpParams();
    if (filters?.agence != null) {
      params = params.set('agence_id', filters.agence.toString());
    }
    return this.http
      .get<VoitureListResponse>(this.base, { params })
      .pipe(map(resp => resp.voitures));
  }

  /** Récupère une voiture par son ID */
  getById(id: number): Observable<Voiture> {
    return this.http
      .get<VoitureDetailResponse>(`${this.base}/${id}`)
      .pipe(map(resp => resp.voiture));
  }

  /** Récupère uniquement les voitures disponibles en filtrant celles dont etat === 'DISPONIBLE' */
  getAvailableCars(filters?: { agence?: number }): Observable<Voiture[]> {
    return this.getAll(filters).pipe(
      map(list => list.filter(v => v.etat === 'DISPONIBLE'))
    );
  }

  /** Met à jour l'état de la voiture */
  updateVoitureState(id: number, etat: string): Observable<Voiture> {
    // Envoi une requête PUT pour mettre à jour l'état de la voiture
    return this.http
      .put<Voiture>(`${this.base}/${id}`, { etat })
      .pipe(map(resp => resp));
  }
}

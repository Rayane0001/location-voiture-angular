import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// TODO: Déplacer potentiellement dans un fichier d'interfaces partagé
export interface Agence {
  id: number;
  nom: string; // Assumer que l'API retourne au moins 'id' et 'nom'
  // Ajoutez d'autres champs retournés par l'API si nécessaire
}

@Injectable({
  providedIn: 'root'
})
export class AgencyService {
  private http = inject(HttpClient);

  // TODO: Externaliser dans les fichiers environment.ts
  private apiUrl = 'http://localhost:8000/api';

  getAgences(): Observable<Agence[]> {
    return this.http.get<Agence[]>(`${this.apiUrl}/agences`);
  }
}

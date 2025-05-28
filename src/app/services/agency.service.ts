import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Agence {
  id_agence: number;
  nom: string;
  adresse?: string;
  ville?: string;
  code_postal?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AgencyService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/api';

  getAgences(): Observable<Agence[]> {
    // On récupère { message: string, agences: Agence[] }
    return this.http
      .get<{ agences: Agence[] }>(`${this.apiUrl}/agences`)
      .pipe(map(response => response.agences));
  }
}

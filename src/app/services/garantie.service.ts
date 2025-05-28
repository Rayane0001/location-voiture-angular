// src/app/services/garantie.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient }       from '@angular/common/http';
import { Observable }       from 'rxjs';
import { map }              from 'rxjs/operators';

export interface Garantie {
  id_garantie: number;
  nom: string;
  tarif_journalier: number;
}

interface ListResp { message: string; garanties: Garantie[]; }

@Injectable({ providedIn: 'root' })
export class GarantieService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/garanties';

  getAll(): Observable<Garantie[]> {
    return this.http
      .get<ListResp>(this.base)
      .pipe(map(resp => resp.garanties));
  }
}

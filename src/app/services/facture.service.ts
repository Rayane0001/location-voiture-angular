import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FactureService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api/factures';

  // Méthode pour annuler la facture
  cancelFacture(reservationId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cancel/${reservationId}`);
  }
}

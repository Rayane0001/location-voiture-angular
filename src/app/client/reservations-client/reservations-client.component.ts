import { Component, OnInit, inject } from '@angular/core';
import { Router }                     from '@angular/router';
import { MatButtonModule }            from '@angular/material/button';
import { ReactiveFormsModule }        from '@angular/forms';

import { ReservationsListComponent }   from '../reservations-list/reservations-list.component';
import { ReservationDetailsComponent } from '../reservation-details/reservation-details.component';
import { UpdateReservationComponent }  from '../update-reservation/update-reservation.component';
import { ClientService, Client }       from '../../services/client.service';

@Component({
  selector: 'app-reservations-client',
  standalone: true,
  imports: [
    MatButtonModule,
    ReactiveFormsModule,
    ReservationsListComponent,
    ReservationDetailsComponent,
    UpdateReservationComponent
  ],
  templateUrl: './reservations-client.component.html',
  styleUrls: ['./reservations-client.component.scss']
})
export class ReservationsClientComponent implements OnInit {
  private router        = inject(Router);
  private clientService = inject(ClientService);

  mode: 'list' | 'view' | 'edit' = 'list';
  selectedId: number | null = null;

  clientId: number | null = null;

  ngOnInit() {
    this.clientService.getAuthenticatedClient().subscribe({
      next: (client: Client) => this.clientId = client.id_client,
      error: err => {
        console.error('Erreur chargement client', err);
        this.clientId = null;
      }
    });
  }

  /** Passage en mode « vue détaillée » */
  viewReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'view';
  }

  /** Passage en mode « édition » */
  editReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'edit';
  }

  /** Retour à la liste */
  backToList(): void {
    this.selectedId = null;
    this.mode = 'list';
  }

  onSaved(): void {
    this.backToList();
  }
}

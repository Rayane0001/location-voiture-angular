// src/app/client/reservations-client/reservations-client.component.ts

import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { ReactiveFormsModule } from '@angular/forms';

import { ReservationsListComponent } from '../reservations-list/reservations-list.component';
import { CreateReservationComponent } from '../create-reservation/create-reservation.component';
import { ReservationDetailsComponent } from '../reservation-details/reservation-details.component';
import { UpdateReservationComponent } from '../update-reservation/update-reservation.component';

@Component({
  selector: 'app-reservations-client',
  standalone: true,
  imports: [
    MatButtonModule,
    ReactiveFormsModule,
    ReservationsListComponent,
    CreateReservationComponent,
    ReservationDetailsComponent,
    UpdateReservationComponent
  ],
  templateUrl: './reservations-client.component.html',
  styleUrls: ['./reservations-client.component.scss']
})
export class ReservationsClientComponent {
  private router = inject(Router);

  selectedId: number | null = null;
  mode: 'list' | 'create' | 'view' | 'edit' = 'list';

  startCreation(): void {
    this.mode = 'create';
  }

  viewReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'view';
  }

  editReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'edit';
  }

  backToList(): void {
    this.selectedId = null;
    this.mode = 'list';
  }

  onSaved(): void {
    this.backToList();
  }
}

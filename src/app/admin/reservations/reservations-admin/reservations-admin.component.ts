import { Component, inject } from '@angular/core';

import { MatButtonModule }            from '@angular/material/button';
import { Router }                     from '@angular/router';

import { ReservationsListComponent }  from '../../../client/reservations-list/reservations-list.component';
import { CreateReservationComponent } from '../../../client/create-reservation/create-reservation.component';
import { ReservationDetailsComponent }from '../../../client/reservation-details/reservation-details.component';
import { UpdateReservationComponent } from '../../../client/update-reservation/update-reservation.component';

@Component({
  selector: 'app-reservations-admin',
  standalone: true,
  imports: [
    MatButtonModule,
    ReservationsListComponent,
    CreateReservationComponent,
    ReservationDetailsComponent,
    UpdateReservationComponent
],
  templateUrl: './reservations-admin.component.html',
  styleUrls: ['./reservations-admin.component.scss']
})
export class ReservationsAdminComponent {
  private router = inject(Router);

  selectedId: number | null = null;
  mode: 'list' | 'create' | 'view' | 'edit' = 'list';

  startCreation() {
    this.selectedId = null;
    this.mode = 'create';
  }

  viewReservation(id: number) {
    this.selectedId = id;
    this.mode = 'view';
  }

  editReservation(id: number) {
    this.selectedId = id;
    this.mode = 'edit';
  }

  backToList() {
    this.selectedId = null;
    this.mode = 'list';
  }

  onSaved() {
    this.backToList();
  }

  deleteReservation(id: number) {
    this.router.navigate(['/admin/reservations', id, 'delete']);
  }
}

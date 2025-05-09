import { Component, OnInit, inject }        from '@angular/core';
import { RouterModule, Router }             from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule }                  from '@angular/material/button';
import { MatFormFieldModule }               from '@angular/material/form-field';
import { MatSelectModule }                  from '@angular/material/select';

import { ReservationsListComponent }        from '../../../client/reservations-list/reservations-list.component';
import { CreateReservationComponent }       from '../../../client/create-reservation/create-reservation.component';
import { ReservationDetailsComponent }      from '../../../client/reservation-details/reservation-details.component';
import { UpdateReservationComponent }       from '../../../client/update-reservation/update-reservation.component';
import { DeleteReservationComponent }       from '../../../client/delete-reservation/delete-reservation.component';

import { ClientService, Client }            from '../../../services/client.service';
import { AuthService }                      from '../../../services/auth.service';

@Component({
  selector: 'app-reservations-admin',
  standalone: true,
  imports: [
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    ReservationsListComponent,
    CreateReservationComponent,
    ReservationDetailsComponent,
    UpdateReservationComponent,
    DeleteReservationComponent
  ],
  templateUrl: './reservations-admin.component.html',
  styleUrls: ['./reservations-admin.component.scss']
})
export class ReservationsAdminComponent implements OnInit {
  private router    = inject(Router);
  private clientSvc = inject(ClientService);
  public  authService = inject(AuthService);

  mode: 'list' | 'create' | 'view' | 'edit' | 'delete' = 'list';
  selectedId: number | null = null;

  clients: Client[] = [];
  selectedClientId: number | null = null;

  ngOnInit() {
    this.clientSvc.getAllClients().subscribe({
      next: res => this.clients = res.clients,
      error: err => console.error('Impossible de charger les clients', err)
    });
  }

  startCreation(): void {
    this.mode = 'create';
    this.selectedId = null;
    this.selectedClientId = null;
  }

  viewReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'view';
  }

  editReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'edit';
  }

  deleteReservation(id: number): void {
    this.selectedId = id;
    this.mode = 'delete';
  }

  backToList(): void {
    this.mode = 'list';
    this.selectedId = null;
  }

  onSaved(): void {
    this.mode = 'list';
    this.selectedId = null;
  }
}

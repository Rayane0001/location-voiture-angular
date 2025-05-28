import { Component, OnInit, Input, inject } from '@angular/core';
import { CommonModule }                      from '@angular/common';
import { MatCardModule }                     from '@angular/material/card';
import { MatIconModule }                     from '@angular/material/icon';
import { MatListModule }                     from '@angular/material/list';
import { ReservationService }                from '../../services/reservation.service';
import { Reservation }                       from '../../models/reservation.model';

@Component({
  selector: 'app-reservation-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatListModule
  ],
  templateUrl: './reservation-details.component.html',
  styleUrls: ['./reservation-details.component.scss']
})
export class ReservationDetailsComponent implements OnInit {
  @Input() id!: number;

  reservation?: Reservation;
  loading = true;

  private svc = inject(ReservationService);

  ngOnInit() {
    this.svc.getById(this.id).subscribe({
      next: r => {
        this.reservation = r;
        this.loading     = false;
      },
      error: err => {
        console.error('Impossible de charger les détails', err);
        this.loading = false;
      }
    });
  }

  downloadInvoice() {
    if (!this.reservation) return;
    window.open(
      `http://localhost:8000/api/reservations/${this.reservation.id_location}/invoice`,
      '_blank'
    );
  }
}

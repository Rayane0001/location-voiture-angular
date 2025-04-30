// src/app/client/reservation-details/reservation-details.component.ts
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute }                     from '@angular/router';
import { CommonModule }                       from '@angular/common';
import { MatCardModule }                      from '@angular/material/card';
import { MatIconModule }                      from '@angular/material/icon';
import { MatButtonModule }                    from '@angular/material/button';
import { MatListModule }                      from '@angular/material/list';

import { ReservationService } from '../../services/reservation.service';
import { Reservation }        from '../../models/reservation.model';

@Component({
  selector: 'app-reservation-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule
  ],
  templateUrl: './reservation-details.component.html',
  styleUrls: ['./reservation-details.component.scss']
})
export class ReservationDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc   = inject(ReservationService);

  private reservationSignal = signal<Reservation | null>(null);
  get reservation() { return this.reservationSignal(); }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.svc.getById(id).subscribe({
      next: r => this.reservationSignal.set(r),
      error: err => console.error('Erreur chargement réservation', err)
    });
  }

  downloadInvoice(): void {
    const id = this.reservation?.id_location;
    if (id) {
      window.open(`http://localhost:8000/api/reservations/${id}/invoice`, '_blank');
    }
  }
}

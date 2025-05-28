import { Component, OnInit, Input, Output, EventEmitter, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule }         from '@angular/common';
import { MatCardModule }        from '@angular/material/card';
import { MatButtonModule }      from '@angular/material/button';
import { MatIconModule }        from '@angular/material/icon';

import { ReservationService }   from '../../services/reservation.service';
import { Reservation }          from '../../models/reservation.model';

@Component({
  selector: 'app-delete-reservation',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './delete-reservation.component.html',
  styleUrls: ['./delete-reservation.component.scss']
})
export class DeleteReservationComponent implements OnInit {
  @Input() reservationId!: number;
  @Output() saved = new EventEmitter<void>();

  reservation!: Reservation;
  canDelete = false;

  private router = inject(Router);
  private svc = inject(ReservationService);

  ngOnInit() {
    this.svc.getById(this.reservationId).subscribe({
      next: r => {
        this.reservation = r;
        const dateDebut = new Date(r.date_debut);
        const now = new Date();

        this.canDelete = dateDebut.getTime() > now.getTime()
          && r.statut !== 'ANNULEE'
          && r.statut !== 'TERMINEE';
      },
      error: err => {
        console.error('❌ Impossible de charger la réservation', err);
        this.canDelete = false;
      }
    });
  }

  onDelete() {
    if (!this.canDelete) return;
    const confirmMsg = `⚠️ Voulez-vous vraiment annuler la réservation #${this.reservationId} ?\nCela annulera également la facture associée.`;
    if (!window.confirm(confirmMsg)) return;

    this.svc.cancel(this.reservationId).subscribe({
      next: () => {
        console.log('✅ Annulation réussie.');
        alert('La réservation et sa facture ont été annulées.');
        this.saved.emit();
      },
      error: err => {
        console.error('❌ Erreur lors de l\'annulation', err);
        const msg = err.error?.message || 'L\'annulation a échoué.';
        alert(msg);
      }
    });
  }
}

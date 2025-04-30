import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router }      from '@angular/router';
import { CommonModule }                from '@angular/common';
import { MatButtonModule }             from '@angular/material/button';
import { MatIconModule }               from '@angular/material/icon';
import { MatCardModule }               from '@angular/material/card';
import { ReservationService }          from '../../services/reservation.service';
import { Reservation }                 from '../../models/reservation.model';

@Component({
  selector: 'app-delete-reservation',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './delete-reservation.component.html',
  styleUrls: ['./delete-reservation.component.scss']
})
export class DeleteReservationComponent implements OnInit {
  reservationId!: number;
  reservation!: Reservation;
  canDelete = false;

  private route  = inject(ActivatedRoute);
  private router = inject(Router);
  private svc    = inject(ReservationService);

  ngOnInit() {
    // 1) Récupérer l'ID depuis l'URL
    this.reservationId = Number(this.route.snapshot.paramMap.get('id'));

    // 2) Charger la réservation pour vérifier date_debut
    this.svc.getById(this.reservationId).subscribe({
      next: (r: Reservation) => {
        this.reservation = r;
        // on compare date_debut (string ISO) avec aujourd'hui
        this.canDelete = new Date(r.date_debut) > new Date();
      },
      error: err => {
        console.error('Impossible de charger la réservation', err);
        this.canDelete = false;
      }
    });
  }

  onDelete() {
    if (!this.canDelete) return;

    const start = new Date(this.reservation.date_debut).toLocaleDateString();
    const end   = new Date(this.reservation.date_fin).toLocaleDateString();

    const confirmed = window.confirm(
      `Vous êtes sur le point de supprimer la réservation #${this.reservationId} ` +
      `du ${start} au ${end}. Cette opération annulera la facture associée.\n` +
      `Confirmez-vous la suppression ?`
    );
    if (!confirmed) return;

    this.svc.delete(this.reservationId).subscribe({
      next: () => {
        // Redirection vers la liste des réservations ou l'accueil
        this.router.navigate(['/reservations']);
      },
      error: err => {
        console.error('Erreur lors de la suppression', err);
        alert('La suppression a échoué. Veuillez réessayer.');
      }
    });
  }
}

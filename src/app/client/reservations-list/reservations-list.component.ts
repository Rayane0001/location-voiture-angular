import { Component, OnInit, Output, EventEmitter, inject, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DatePipe } from '@angular/common';

import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation.model';
import { AgencyService, Agence } from '../../services/agency.service';

@Component({
  selector: 'app-reservations-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterModule,
    MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    DatePipe
  ],
  templateUrl: './reservations-list.component.html',
  styleUrls: ['./reservations-list.component.scss']
})
export class ReservationsListComponent implements OnInit {
  @Output() viewReservation   = new EventEmitter<number>();
  @Output() editReservation   = new EventEmitter<number>();
  @Output() deleteReservation = new EventEmitter<number>();

  /** Si true, on masque filtres « client » et « agence », et la colonne client */
  @Input() clientMode = false;
  /** ID du client si clientMode */
  @Input() clientId: number | null = null;

  reservations: Reservation[] = [];
  agences: Agence[] = [];

  clientFilter  = new FormControl('');
  agenceFilter  = new FormControl<number | null>(null);
  voitureFilter = new FormControl('');

  /** Colonnes affichées, on enlève 'client' si clientMode */
  displayedColumns: string[] = [];

  private reservationSvc = inject(ReservationService);
  private agencySvc      = inject(AgencyService);
  private router         = inject(Router);

  ngOnInit() {
    // Charger la liste des agences pour le filtre
    this.agencySvc.getAgences().subscribe({
      next: list => this.agences = list,
      error: err  => console.error('Impossible de charger les agences', err)
    });

    // Initialiser displayedColumns
    const baseCols = [
      'date_debut',
      'date_fin',
      'vehicule',
      'client',
      'statut',
      'facture',
      'retrait',
      'retour',
      'actions'
    ];
    this.displayedColumns = this.clientMode
      ? baseCols.filter(col => col !== 'client')
      : baseCols.slice();

    // Réaction aux changements de filtres
    this.clientFilter.valueChanges.subscribe(() => this.load());
    this.agenceFilter.valueChanges.subscribe(() => this.load());
    this.voitureFilter.valueChanges.subscribe(() => this.load());

    // Chargement initial
    this.load();
  }

  private load() {
    const f: any = {};

    if (this.clientMode && this.clientId != null) {
      // Mode client → on force le filtre sur son propre ID
      f.client = this.clientId;
    } else {
      // Ancien comportement pour Admin/Agent
      const c = this.clientFilter.value?.trim();
      if (c) {
        const n = Number(c);
        if (!isNaN(n)) {
          f.client = n;
        }
      }
      if (this.agenceFilter.value != null) {
        f.agence = this.agenceFilter.value;
      }
    }

    const v = this.voitureFilter.value?.trim();
    if (v) {
      f.voiture = v;
    }

    this.reservationSvc.getAll(f).subscribe({
      next: (data: Reservation[]) => this.reservations = data,
      error: err => console.error('Impossible de charger les réservations', err)
    });
  }

  sortData(sort: Sort) {
    if (!sort.active || !sort.direction) return;
    const data = [...this.reservations];
    data.sort((a, b) => {
      let aKey: any, bKey: any;
      if (sort.active === 'date_debut') {
        aKey = new Date(a.date_debut).getTime();
        bKey = new Date(b.date_debut).getTime();
      } else if (sort.active === 'client') {
        aKey = `${a.client?.nom ?? ''} ${a.client?.prenom ?? ''}`.toLowerCase();
        bKey = `${b.client?.nom ?? ''} ${b.client?.prenom ?? ''}`.toLowerCase();
      } else {
        return 0;
      }
      return (aKey < bKey ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
    this.reservations = data;
  }

  onView(id: number)   { this.viewReservation.emit(id); }
  onEdit(id: number)   { this.editReservation.emit(id); }
  onDelete(id: number) { this.deleteReservation.emit(id); }

  downloadInvoice(id: number) {
    window.open(`http://localhost:8000/api/reservations/${id}/invoice`, '_blank');
  }

  startRetrait(id: number) {
    this.router.navigate(['/agent/withdraw', id]);
  }
  viewRetrait(id: number) {
    this.router.navigate(['/agent/withdraw', id]);
  }
  goToReturn(id: number) {
    this.router.navigate(['/agent/return', id]);
  }
  viewRetour(id: number) {
    this.router.navigate(['/agent/return', id]);
  }
}

// src/app/client/reservations-list/reservations-list.component.ts

import { Component, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';

import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation.model';
import { AgencyService, Agence } from '../../services/agency.service';
import {DatePipe} from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';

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
    DatePipe,
    MatTooltipModule
  ],
  templateUrl: './reservations-list.component.html',
  styleUrls: ['./reservations-list.component.scss']
})
export class ReservationsListComponent implements OnInit {
  @Output() viewReservation   = new EventEmitter<number>();
  @Output() editReservation   = new EventEmitter<number>();
  @Output() deleteReservation = new EventEmitter<number>();

  private reservationSvc = inject(ReservationService);
  private agencySvc      = inject(AgencyService);
  private router         = inject(Router);

  reservations: Reservation[] = [];
  agences: Agence[] = [];

  clientFilter  = new FormControl('');
  agenceFilter  = new FormControl<number | null>(null);
  voitureFilter = new FormControl('');

  displayedColumns = [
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

  ngOnInit() {
    this.agencySvc.getAgences().subscribe({
      next: list => this.agences = list,
      error: err  => console.error('Impossible de charger les agences', err)
    });

    this.load();
    this.clientFilter.valueChanges.subscribe(() => this.load());
    this.agenceFilter.valueChanges.subscribe(() => this.load());
    this.voitureFilter.valueChanges.subscribe(() => this.load());
  }

  private load() {
    const f: { client?: number; agence?: number } = {};
    const c = this.clientFilter.value?.trim();
    if (c) {
      const n = Number(c);
      if (!isNaN(n)) f.client = n;
    }
    if (this.agenceFilter.value != null) {
      f.agence = this.agenceFilter.value;
    }
    this.reservationSvc.getAll(f).subscribe({
      next: data => this.reservations = data,
      error: err  => console.error('Impossible de charger les réservations', err)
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

  /** Lance le composant de retrait */
  startRetrait(id: number) {
    this.router.navigate(['/agent/withdraw', id]);
  }

  /** Visualise un retrait existant */
  viewRetrait(id: number) {
    this.router.navigate(['/agent/withdraw', id]);
  }

  /** Lance le composant de retour */
  goToReturn(id: number) {
    this.router.navigate(['/agent/return', id]);
  }

  /** Visualise un retour existant */
  viewRetour(id: number) {
    this.router.navigate(['/agent/return', id]);
  }
}

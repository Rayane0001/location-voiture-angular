import { Component, OnInit, inject, EventEmitter, Output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation.model';

@Component({
  selector: 'app-reservations-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './reservations-list.component.html',
  styleUrls: ['./reservations-list.component.scss']
})
export class ReservationsListComponent implements OnInit {
  @Output() viewReservation   = new EventEmitter<number>();
  @Output() editReservation   = new EventEmitter<number>();
  @Output() deleteReservation = new EventEmitter<number>();

  private svc    = inject(ReservationService);
  private router = inject(Router);

  // Données et signaux
  reservationsSignal = signal<Reservation[]>([]);
  get reservations() { return this.reservationsSignal(); }

  // Filtres
  clientFilter  = new FormControl('');
  agenceFilter  = new FormControl('');
  voitureFilter = new FormControl('');

  // Colonnes (ordre et clés **exactes**)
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
    this.load();
    this.clientFilter.valueChanges.subscribe(() => this.load());
    this.agenceFilter.valueChanges.subscribe(() => this.load());
    this.voitureFilter.valueChanges.subscribe(() => this.load());
  }

  private load() {
    const f = {
      client:  Number(this.clientFilter.value)  || undefined,
      agence:  Number(this.agenceFilter.value)  || undefined,
      voiture: Number(this.voitureFilter.value) || undefined
    };
    this.svc.getAll(f).subscribe(res => this.reservationsSignal.set(res));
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
        aKey = (a.client.nom + ' ' + a.client.prenom).toLowerCase();
        bKey = (b.client.nom + ' ' + b.client.prenom).toLowerCase();
      } else {
        return 0;
      }
      return (aKey < bKey ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
    this.reservationsSignal.set(data);
  }

  onView(id: number)   { this.viewReservation.emit(id); }
  onEdit(id: number)   { this.editReservation.emit(id); }
  onDelete(id: number) { this.deleteReservation.emit(id); }

  downloadInvoice(id: number) {
    window.open(`http://localhost:8000/api/reservations/${id}/invoice`, '_blank');
  }
  viewRetrait(id: number) { this.router.navigate(['/admin/reservations', id, 'retrait']); }
  viewRetour(id: number)  { this.router.navigate(['/admin/reservations', id, 'retour']); }
}

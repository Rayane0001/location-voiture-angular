// src/app/client/reservations-list/reservations-list.component.ts

import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule }    from '@angular/forms';
import { CommonModule }                       from '@angular/common';
import { MatTableModule }                     from '@angular/material/table';
import { MatSortModule, Sort }                from '@angular/material/sort';
import { MatFormFieldModule }                 from '@angular/material/form-field';
import { MatInputModule }                     from '@angular/material/input';
import { MatSelectModule }                    from '@angular/material/select';
import { MatButtonModule }                    from '@angular/material/button';
import { MatIconModule }                      from '@angular/material/icon';

import { ReservationService } from '../../services/reservation.service';
import { Reservation }        from '../../models/reservation.model';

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
  private svc = inject(ReservationService);

  // données et signaux
  reservationsSignal = signal<Reservation[]>([]);
  get reservations() { return this.reservationsSignal(); }

  // filtres
  clientFilter  = new FormControl('');
  agenceFilter  = new FormControl('');
  voitureFilter = new FormControl('');

  // configuration du tableau
  displayedColumns = [
    'date_debut',
    'date_fin',
    'vehicule',
    'client',
    'statut',
    'facture',
    'retrait',
    'retour'
  ];

  ngOnInit() {
    // 1) charger tout au départ
    this.load();

    // 2) réagir aux filtres
    this.clientFilter.valueChanges.subscribe(() => this.load());
    this.agenceFilter.valueChanges.subscribe(() => this.load());
    this.voitureFilter.valueChanges.subscribe(() => this.load());
  }

  private load() {
    // on transforme client null/'' en undefined
    const clientVal = this.clientFilter.value;
    const clientFilter =
      typeof clientVal === 'string' && clientVal.trim() !== ''
        ? clientVal.trim()
        : undefined;

    const f = {
      client:  clientFilter,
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
      switch (sort.active) {
        case 'date_debut':
          aKey = new Date(a.date_debut).getTime();
          bKey = new Date(b.date_debut).getTime();
          break;
        case 'client':
          aKey = (a.client.nom + ' ' + a.client.prenom).toLowerCase();
          bKey = (b.client.nom + ' ' + b.client.prenom).toLowerCase();
          break;
        default:
          return 0;
      }
      return (aKey < bKey ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
    this.reservationsSignal.set(data);
  }

  // liens d’action
  downloadInvoice(id: number) {
    window.open(`http://localhost:8000/api/reservations/${id}/invoice`, '_blank');
  }
  viewRetrait(id: number) {
    // TODO: implémenter la navigation vers le composant de retrait
  }
  viewRetour(id: number) {
    // TODO: implémenter la navigation vers le composant de retour
  }
}

// src/app/client/reservations-list/reservations-list.component.ts

import { Component, OnInit, Output, EventEmitter, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule }           from '@angular/forms';
import { CommonModule }                               from '@angular/common';
import { MatTableModule }                             from '@angular/material/table';
import { MatSortModule, Sort }                        from '@angular/material/sort';
import { MatFormFieldModule }                         from '@angular/material/form-field';
import { MatInputModule }                             from '@angular/material/input';
import { MatSelectModule }                            from '@angular/material/select';
import { MatButtonModule }                            from '@angular/material/button';
import { MatIconModule }                              from '@angular/material/icon';
import { Router, RouterModule }                       from '@angular/router';

import { ReservationService }                         from '../../services/reservation.service';
import { Reservation }                                from '../../models/reservation.model';
import { AgencyService, Agence }                      from '../../services/agency.service';

@Component({
  selector: 'app-reservations-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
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

  private reservationSvc = inject(ReservationService);
  private agencySvc      = inject(AgencyService);
  private router         = inject(Router);

  // données
  reservations: Reservation[] = [];
  agences: Agence[] = [];

  // filtres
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
    // 1) charger la liste des agences pour le select
    this.agencySvc.getAgences().subscribe({
      next: list => this.agences = list,
      error: err => console.error('Impossible de charger les agences', err)
    });

    // 2) chargement initial + rechargement à chaque modification de filtre
    this.load();
    this.clientFilter.valueChanges.subscribe(() => this.load());
    this.agenceFilter.valueChanges.subscribe(() => this.load());
    this.voitureFilter.valueChanges.subscribe(() => this.load());
  }

  private load() {
    const f: { client?: number; agence?: number } = {};
    const c = this.clientFilter.value?.trim();
    if (c) {
      // si c'est un nombre on l'utilise comme ID, sinon on pourrait étendre à un filtrage côté client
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
        const aName = `${a.client?.nom ?? ''} ${a.client?.prenom ?? ''}`.toLowerCase();
        const bName = `${b.client?.nom ?? ''} ${b.client?.prenom ?? ''}`.toLowerCase();
        aKey = aName;
        bKey = bName;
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

  viewRetrait(id: number) {
    this.router.navigate(['/admin/reservations', id, 'retrait']);
  }

  openRetourForm(id: number) {
    const loc = this.reservations.find(r => r.id_location === id);
    if (!loc || loc.statut !== 'EN_COURS') {
      alert('🚫 Seules les réservations en cours peuvent être retournées.');
      return;
    }
    const kilometrage    = Number(prompt('Kilométrage final ?'));
    const niveauEssence  = Number(prompt('Niveau d\'essence (%) ?'));
    const etatExterieur  = prompt('État extérieur ?') || '';
    const etatInterieur  = prompt('État intérieur ?') || '';
    const commentaire    = prompt('Commentaire (facultatif) ?') || '';
    if (isNaN(kilometrage) || isNaN(niveauEssence)) {
      alert('⚠️ Kilométrage ou niveau d\'essence invalide.');
      return;
    }
    const payload = {
      date_retour:    new Date().toISOString().slice(0,10),
      kilometrage,
      niveau_essence: niveauEssence,
      etat_exterieur: etatExterieur,
      etat_interieur: etatInterieur,
      commentaire
    };
    this.reservationSvc.postRetour(id, payload).subscribe({
      next: resp => {
        alert(resp.message);
        if (resp.pdf_link) window.open(resp.pdf_link, '_blank');
        this.load();
      },
      error: err => {
        console.error('Erreur retour véhicule', err);
        alert(err.error?.message || 'Le retour a échoué.');
      }
    });
  }

  viewRetour(id: number) {
    this.router.navigate(['/admin/reservations', id, 'retour']);
  }
}

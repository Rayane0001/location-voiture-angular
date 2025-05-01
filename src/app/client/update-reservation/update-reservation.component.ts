import { Component, OnInit, inject, Input } from '@angular/core'; // ← Ajout de Input
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule }           from '@angular/material/card';
import { MatStepperModule }        from '@angular/material/stepper';
import { MatFormFieldModule }      from '@angular/material/form-field';
import { MatSelectModule }         from '@angular/material/select';
import { MatInputModule }          from '@angular/material/input';
import { MatDatepickerModule }     from '@angular/material/datepicker';
import { MatNativeDateModule }     from '@angular/material/core';
import { MatButtonModule }         from '@angular/material/button';
import { MatCheckboxModule }       from '@angular/material/checkbox';
import { ReservationService }      from '../../services/reservation.service';
import { Reservation }             from '../../models/reservation.model';

@Component({
  selector: 'app-update-reservation',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatCheckboxModule
],
  templateUrl: './update-reservation.component.html',
  styleUrls: ['./update-reservation.component.scss']
})
export class UpdateReservationComponent implements OnInit {
  @Input() reservationId!: number;
  reservationForm!: FormGroup;
  isEditable = true;

  // listes statiques ou à remplacer par appels API
  agences = [
    { id: 1, nom: 'Lens' },
    { id: 2, nom: 'Arras' }
  ];
  vehicules = [
    { id: 101, nom: 'Peugeot 208' },
    { id: 102, nom: 'Renault Clio' }
  ];

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc   = inject(ReservationService);

  ngOnInit() {
    // 1) Init form
    this.reservationForm = this.fb.group({
      agence:               ['', Validators.required],
      dateDebut:            ['', Validators.required],
      dateFin:              ['', Validators.required],
      vehicule:             ['', Validators.required],
      garantie:             ['', [Validators.required, Validators.min(0)]],
      gps:                  [false],
      siegeBebe:            [false],
      conducteurAdditionnel:[false],
      nom:                  ['', Validators.required],
      prenom:               ['', Validators.required],
      email:                ['', [Validators.required, Validators.email]],
      telephone:            ['', Validators.required]
    });

    // 2) Récupérer l'ID et charger
    this.reservationId = Number(this.route.snapshot.paramMap.get('id'));
    this.svc.getById(this.reservationId).subscribe({
      next: (r: Reservation) => {
        this.patchForm(r);
        if (new Date(r.date_debut) < new Date()) {
          this.isEditable = false;
          this.reservationForm.disable();
        }
      },
      error: err => console.error('Chargement réservation:', err)
    });
  }

  private patchForm(r: Reservation) {
    const options = Array.isArray(r.options) ? r.options : [];

    this.reservationForm.patchValue({
      agence:                r.voiture?.categorie?.id_categorie, // ou une autre logique si besoin
      dateDebut:             new Date(r.date_debut),
      dateFin:               new Date(r.date_fin),
      vehicule:              r.voiture?.id_voiture,
      garantie:              r.garantie?.id_garantie ?? '',

      // Options booléennes
      gps:                   options.some(o => o.nom.toLowerCase() === 'gps'),
      siegeBebe:             options.some(o => o.nom.toLowerCase() === 'siege_bebe'),
      conducteurAdditionnel: options.some(o => o.nom.toLowerCase() === 'conducteur_additionnel'),

      nom:                   r.client?.nom || '',
      prenom:                r.client?.prenom || '',
      email:                 r.client?.email_contact || '',
      telephone:             r.client?.telephone || ''
    });
  }

  onSubmit() {
    if (!this.isEditable || this.reservationForm.invalid) return;

    this.svc.update(this.reservationId, this.reservationForm.value).subscribe({
      next: () => this.router.navigate(['/']),
      error: err => console.error('Mise à jour échouée:', err)
    });
  }
}

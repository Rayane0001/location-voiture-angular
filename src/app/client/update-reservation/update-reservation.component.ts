import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule }            from '@angular/common';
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
import { Reservation }             from '../../models/reservation.model'; // à créer/synchroniser

@Component({
  selector: 'app-update-reservation',
  standalone: true,
  imports: [
    CommonModule,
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
  reservationForm!: FormGroup;
  reservationId!: number;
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
        if (new Date(r.dateDebut) < new Date()) {
          this.isEditable = false;
          this.reservationForm.disable();
        }
      },
      error: err => console.error('Chargement réservation:', err)
    });
  }

  private patchForm(r: Reservation) {
    this.reservationForm.patchValue({
      agence:               r.agenceId,
      dateDebut:            new Date(r.dateDebut),
      dateFin:              new Date(r.dateFin),
      vehicule:             r.vehiculeId,
      garantie:             r.garantie,
      gps:                  r.options.gps,
      siegeBebe:            r.options.siegeBebe,
      conducteurAdditionnel:r.options.conducteurAdditionnel,
      nom:                  r.client.nom,
      prenom:               r.client.prenom,
      email:                r.client.email,
      telephone:            r.client.telephone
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

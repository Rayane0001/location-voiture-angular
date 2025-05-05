// src/app/client/update-reservation/update-reservation.component.ts

import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  inject
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';

import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../models/reservation.model';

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
  @Output() reservationSaved = new EventEmitter<void>(); // <- corrigé ici

  reservationForm!: FormGroup;
  isEditable = true;

  agences = [
    { id: 1, nom: 'Lens' },
    { id: 2, nom: 'Arras' }
  ];

  vehicules = [
    { id: 101, nom: 'Peugeot 208' },
    { id: 102, nom: 'Renault Clio' }
  ];

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private svc = inject(ReservationService);

  ngOnInit() {
    this.reservationForm = this.fb.group({
      agence: ['', Validators.required],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      vehicule: ['', Validators.required],
      garantie: ['', [Validators.required, Validators.min(0)]],
      gps: [false],
      siegeBebe: [false],
      conducteurAdditionnel: [false],
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required]
    });

    if (this.reservationId) {
      this.svc.getById(this.reservationId).subscribe({
        next: (r: Reservation) => {
          this.patchForm(r);

          if (new Date(r.date_debut) < new Date()) {
            this.isEditable = false;
            this.reservationForm.disable();
          }
        },
        error: err => console.error('Erreur lors du chargement de la réservation', err)
      });
    }
  }

  private patchForm(r: Reservation) {
    const opts = Array.isArray(r.options) ? r.options : [];

    this.reservationForm.patchValue({
      agence: r.voiture?.categorie?.id_categorie ?? '',
      dateDebut: new Date(r.date_debut),
      dateFin: new Date(r.date_fin),
      vehicule: r.voiture?.id_voiture ?? '',
      garantie: r.garantie?.id_garantie ?? '',
      gps: opts.some(o => o.nom.toLowerCase() === 'gps'),
      siegeBebe: opts.some(o => o.nom.toLowerCase() === 'siège bébé'),
      conducteurAdditionnel: opts.some(o => o.nom.toLowerCase() === 'conducteur additionnel'),
      nom: r.client?.nom ?? '',
      prenom: r.client?.prenom ?? '',
      email: r.client?.email_contact ?? '',
      telephone: r.client?.telephone ?? ''
    });
  }

  onSubmit() {
    if (!this.isEditable || this.reservationForm.invalid) return;

    this.svc.update(this.reservationId, this.reservationForm.value).subscribe({
      next: () => {
        this.reservationSaved.emit(); // <- corrigé ici aussi
        this.router.navigate(['/admin/reservations']);
      },
      error: err => {
        console.error('Mise à jour échouée', err);
        alert('La mise à jour a échoué.');
      }
    });
  }
}

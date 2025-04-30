import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-reservation',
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
  templateUrl: './create-reservation.component.html',
})
export class CreateReservationComponent implements OnInit {
  reservationForm!: FormGroup;

  agences = [
    { id: 1, nom: 'Lens' },
    { id: 2, nom: 'Arras' }
  ];
  vehicules = [
    { id: 101, nom: 'Peugeot 208' },
    { id: 102, nom: 'Renault Clio' }
  ];

  private fb = inject(FormBuilder);
  private router = inject(Router); // ✅ Injection du router

  ngOnInit() {
    this.reservationForm = this.fb.group({
      agence: ['', Validators.required],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      vehicule: ['', Validators.required],
      garantie: ['', Validators.required],
      gps: [false],
      siegeBebe: [false],
      conducteurAdditionnel: [false],
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      const reservation = this.reservationForm.value;
      console.log('Envoi réservation', reservation);
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 500);
    }
  }
}

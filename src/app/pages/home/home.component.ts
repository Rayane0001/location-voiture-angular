import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { AgencyService, Agence } from '../../services/agency.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  // Création du formulaire
  bookingForm: FormGroup = inject(FormBuilder).group({
    departureAgency: ['', Validators.required],
    returnAgency:    ['', Validators.required],
    startDate:       ['', Validators.required],
    endDate:         ['', Validators.required]
  });

  // Signal interne pour stocker les agences
  private agencesSignal = signal<Agence[]>([]);

  // Getter exposé pour le *ngFor
  get agencesList(): Agence[] {
    return this.agencesSignal();
  }

  private agencyService = inject(AgencyService);

  ngOnInit(): void {
    this.loadAgences();
  }

  private loadAgences(): void {
    this.agencyService.getAgences().subscribe({
      next: list => this.agencesSignal.set(list),
      error: ()   => this.agencesSignal.set([])
    });
  }

  searchAvailability(): void {
    if (this.bookingForm.valid) {
      console.log('Recherche disponibilité avec :', this.bookingForm.value);
      // Ici tu peux router vers la page de résultats
    } else {
      console.error('Formulaire invalide');
    }
  }
}

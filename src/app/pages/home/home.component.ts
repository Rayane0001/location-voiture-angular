import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AgencyService, Agence } from '../../services/agency.service'; // Import du service et de l'interface

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private agencyService = inject(AgencyService); // Injection du service

  bookingForm!: FormGroup;
  agences = signal<Agence[]>([]); // Utilisation d'un signal pour les agences

  ngOnInit(): void {
    this.loadAgences(); // Appel pour charger les agences
    this.bookingForm = this.fb.group({
      departureAgency: ['', Validators.required],
      returnAgency: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    });
  }

  loadAgences(): void {
    this.agencyService.getAgences().subscribe({
      next: (data) => this.agences.set(data),
      error: (err) => console.error('Erreur chargement agences:', err)
      // TODO: Gestion d'erreur plus robuste (ex: message utilisateur)
    });
  }

  searchAvailability(): void {
    if (this.bookingForm.valid) {
      const formValues = this.bookingForm.value;
      console.log('Recherche disponibilité avec:', formValues);
      // TODO: Navigation vers la page de résultats
    } else {
      console.error('Formulaire invalide');
    }
  }
}

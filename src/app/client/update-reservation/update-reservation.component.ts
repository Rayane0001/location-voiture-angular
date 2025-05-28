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

// Importez CommonModule pour les pipes et directives standards comme currency
import { CommonModule } from '@angular/common';

// Importez forkJoin pour charger plusieurs observables en parallèle
import { forkJoin, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


import { ReservationService } from '../../services/reservation.service';
// Importez les modèles existants, y compris la nouvelle interface VoitureListResponseItem
import {
  Reservation,
  Voiture, // Utilisé potentiellement pour le patchForm si la réservation contient l'objet Voiture complet
  Option,
  Garantie,
  VoitureListResponseItem // Importez la nouvelle interface pour la liste des véhicules
} from '../../models/reservation.model';


@Component({
  selector: 'app-update-reservation',
  standalone: true,
  imports: [
    CommonModule, // Ajoutez CommonModule ici
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './update-reservation.component.html',
  styleUrls: ['./update-reservation.component.scss']
})
export class UpdateReservationComponent implements OnInit {
  @Input() reservationId!: number;
  @Output() reservationSaved = new EventEmitter<void>();

  reservationForm!: FormGroup;
  isEditable = true;
  isLoading = true; // Indicateur de chargement


  // Propriété pour stocker les données chargées dynamiquement
  // Utilise VoitureListResponseItem[] pour la liste des véhicules
  availableVehicules: VoitureListResponseItem[] = [];
  availableOptions: Option[] = [];
  availableGaranties: Garantie[] = [];

  // Propriété pour stocker l'ID client original lors du chargement
  private originalClientId: number | null = null;

  // IDs des options mapés par leur nom (rempli dynamiquement avec id_option)
  private optionIds: { [key: string]: number | undefined } = {};


  private fb = inject(FormBuilder);
  private router = inject(Router);
  // Injecter le service mis à jour
  private svc = inject(ReservationService);

  ngOnInit() {
    // Initialisation du formulaire SANS le champ 'agence'
    // Les champs client (nom, prenom, email, tel) sont pour l'affichage mais pas envoyés pour l'update
    this.reservationForm = this.fb.group({
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      vehicule: ['', Validators.required], // Stocke l'id_voiture
      garantie: ['', [Validators.required]], // Stocke l'id_garantie
      gps: [false], // Booléen
      siegeBebe: [false], // Booléen
      conducteurAdditionnel: [false], // Booléen
      nom: ['', Validators.required], // Pour affichage
      prenom: ['', Validators.required], // Pour affichage
      email: ['', [Validators.required, Validators.email]], // Pour affichage
      telephone: ['', Validators.required] // Pour affichage
    });

    if (this.reservationId) {
      this.isLoading = true; // Activer l'indicateur de chargement

      // Utiliser forkJoin pour charger toutes les données nécessaires en parallèle
      forkJoin({
        reservation: this.svc.getById(this.reservationId), // Retourne un Observable<Reservation> (avec Voiture potentiellement imbriquée)
        vehicules: this.svc.getVehicles(), // Retourne un Observable<VoitureListResponseItem[]>
        options: this.svc.getOptions(),     // Retourne un Observable<Option[]>
        garanties: this.svc.getGuarantees() // Retourne un Observable<Garantie[]>
      }).pipe(
        tap(({ reservation, vehicules, options, garanties }) => {
          // Traiter les données de la réservation
          this.originalClientId = reservation.client?.id_client ?? null;
          this.patchForm(reservation); // Patch le formulaire avec les données de la réservation

          // Stocker les données des listes chargées (types basés sur les modèles importés)
          // L'affectation ici est correcte car availableVehicules est de type VoitureListResponseItem[]
          this.availableVehicules = vehicules;
          this.availableOptions = options;
          this.availableGaranties = garanties;

          // Peupler optionIds à partir des options chargées (en utilisant id_option du modèle Option)
          this.optionIds = this.mapOptionsToIds(options);
          console.log("Options IDs mapés:", this.optionIds);

          // --- CORRECTION LOGIQUE DE VALIDATION DE DATE ---
          const reservationStartDate = new Date(reservation.date_debut);
          reservationStartDate.setHours(0, 0, 0, 0);

          const today = new Date();
          today.setHours(0, 0, 0, 0);

          if (reservationStartDate < today) {
            this.isEditable = false;
            this.reservationForm.disable();
            console.warn("Réservation passée, modification désactivée.");
          } else {
            this.isEditable = true;
            this.reservationForm.enable();
            console.log("Réservation future ou d'aujourd'hui, modification possible.");
          }
          // --- FIN CORRECTION LOGIQUE VALIDATION DATE ---

        }),
        // Gérer les erreurs de l'une des requêtes
        catchError(err => {
          console.error('Erreur lors du chargement des données (réservation, listes):', err);
          alert('Erreur lors du chargement des données. Détails : ' + (err.message || JSON.stringify(err)));
          this.isLoading = false;
          throw err; // Renvoyer l'erreur
        })
      ).subscribe({
        next: () => {
          console.log('Chargement des données terminé.');
          this.isLoading = false;
        },
        error: (err) => {
          // Géré dans catchError
        }
      });
    } else {
      console.error("Aucun ID de réservation fourni pour la mise à jour.");
      alert("Impossible de charger la réservation : ID manquant.");
      this.isLoading = false;
    }
  }

  // Méthode pour mapper les options chargées de l'API aux clés utilisées dans le formulaire
  private mapOptionsToIds(options: Option[]): { [key: string]: number | undefined } { // Utilise le modèle Option
    const optionMap: { [key: string]: number | undefined } = {};
    if (options) {
      options.forEach(opt => {
        // Mappage basé sur les noms d'options et les formControlName, utilisant opt.id_option
        if (opt.nom?.toLowerCase() === 'gps') {
          optionMap['gps'] = opt.id_option;
        } else if (opt.nom?.toLowerCase() === 'siège bébé') {
          optionMap['siegeBebe'] = opt.id_option;
        } else if (opt.nom?.toLowerCase() === 'conducteur additionnel') {
          optionMap['conducteurAdditionnel'] = opt.id_option;
        }
        // Ajouter d'autres options si nécessaire
      });
    }
    return optionMap;
  }


  private patchForm(r: Reservation) {
    const opts = Array.isArray(r.options) ? r.options : [];

    this.reservationForm.patchValue({
      // agence: r.voiture?.categorie?.id_categorie ?? '', <-- Supprimé
      dateDebut: new Date(r.date_debut),
      dateFin: new Date(r.date_fin),
      // Patch avec les IDs de la réservation (types correspondent aux modèles)
      // r.voiture?.id_voiture est correct car r est de type Reservation qui a voiture?: Voiture
      vehicule: r.voiture?.id_voiture ?? '',
      garantie: r.garantie?.id_garantie ?? '',
      // Patch les booléens des options
      gps: opts.some(o => o.nom?.toLowerCase() === 'gps'), // Utiliser nom?.toLowerCase() pour sécurité
      siegeBebe: opts.some(o => o.nom?.toLowerCase() === 'siège bébé'),
      conducteurAdditionnel: opts.some(o => o.nom?.toLowerCase() === 'conducteur additionnel'),
      // Patch les détails client (pour affichage uniquement)
      nom: r.client?.nom ?? '',
      prenom: r.client?.prenom ?? '',
      email: r.client?.email_contact ?? '',
      telephone: r.client?.telephone ?? ''
    });

    // Désactiver les champs client si non modifiables
    this.reservationForm.controls['nom'].disable();
    this.reservationForm.controls['prenom'].disable();
    this.reservationForm.controls['email'].disable();
    this.reservationForm.controls['telephone'].disable();
  }

  onSubmit() {
    if (!this.isEditable || this.reservationForm.invalid) {
      console.log("Soumission annulée: formulaire non modifiable ou invalide.");
      if(this.reservationForm.invalid) {
        console.warn("Formulaire invalide. Vérifiez les champs requis.");
      }
      return;
    }

    const formValues = this.reservationForm.value;

    const dateDebutString = formValues.dateDebut instanceof Date && !isNaN(formValues.dateDebut.getTime())
      ? formValues.dateDebut.toISOString() : null;
    const dateFinString = formValues.dateFin instanceof Date && !isNaN(formValues.dateFin.getTime())
      ? formValues.dateFin.toISOString() : null;

    if (!dateDebutString || !dateFinString) {
      console.error("Erreur de conversion de date. Les dates ne sont pas valides.");
      alert("Erreur: Les dates sélectionnées ne sont pas valides.");
      return;
    }

    const selectedOptionIds: number[] = [];
    if (formValues.gps && this.optionIds['gps'] !== undefined) {
      selectedOptionIds.push(this.optionIds['gps']);
    }
    if (formValues.siegeBebe && this.optionIds['siegeBebe'] !== undefined) {
      selectedOptionIds.push(this.optionIds['siegeBebe']);
    }
    if (formValues.conducteurAdditionnel && this.optionIds['conducteurAdditionnel'] !== undefined) {
      selectedOptionIds.push(this.optionIds['conducteurAdditionnel']);
    }

    const payloadForBackend = {
      id_client: this.originalClientId,
      id_voiture_reservee: formValues.vehicule, // Value is id_voiture
      id_garantie: formValues.garantie,       // Value is id_garantie
      date_debut: dateDebutString,
      date_fin: dateFinString,
      liste_options: selectedOptionIds
    };

    console.log("Payload envoyé au backend:", payloadForBackend);


    this.svc.update(this.reservationId, payloadForBackend).subscribe({
      next: () => {
        console.log('Mise à jour réussie');
        this.reservationSaved.emit();
        this.router.navigate(['/admin/reservations']);
      },
      error: err => {
        console.error('Mise à jour échouée', err);
        if (err.error && err.error.message) {
          let errorMessage = 'Mise à jour échouée: ' + err.error.message;
          if (err.error.errors) {
            errorMessage += '\nDétails des validations:\n';
            for (const key in err.error.errors) {
              if (err.error.errors.hasOwnProperty(key)) {
                errorMessage += `- ${key}: ${err.error.errors[key].join(', ')}\n`;
              }
            }
          }
          alert(errorMessage);
        } else {
          alert('La mise à jour a échoué (erreur inconnue).');
        }
      }
    });
  }
}

// src/app/components/voitures-list/voitures-list.component.ts

import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule }   from '@angular/forms';
import { MatTableModule }                     from '@angular/material/table';
import { MatFormFieldModule }                 from '@angular/material/form-field';
import { MatInputModule }                     from '@angular/material/input';
import { MatSortModule, Sort }                from '@angular/material/sort';
import { MatButtonModule }                    from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { Router }                             from '@angular/router';

import { takeUntil, Subject }                   from 'rxjs'; // Importez Subject et takeUntil

// --- Importez votre modèle Voiture ---
import { Voiture } from '../../models/voiture.model'; // Assurez-vous que le chemin est correct

// --- Importez votre VoitureService ---
import { VoitureService } from '../../services/voiture.service'; // Assurez-vous que le chemin est correct


import { AuthService }           from '../../services/auth.service';


@Component({
  selector: 'app-voitures-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSortModule,
    MatButtonModule,
    MatCard,
    MatCardTitle,
    MatCardContent
],
  templateUrl: './voitures-list.component.html',
  styleUrls: ['./voitures-list.component.scss']
})
export class VoituresListComponent implements OnInit {
  // Injectez votre VoitureService
  private voitureService = inject(VoitureService); // <<< Injection
  private authService   = inject(AuthService);
  private router        = inject(Router);

  voitures: Voiture[] = [];
  filteredVoitures: Voiture[] = [];
  filterControl = new FormControl('');
  isAdmin = false;

  // --- Définir les colonnes à afficher dans le tableau ---
  // Assurez-vous que ces noms correspondent aux matColumnDef dans le HTML
  // Utilisez des noms qui correspondent aux propriétés de votre modèle Voiture et aux noms de relations si elles sont chargées
  displayedColumns: string[] = ['immatriculation', 'marque', 'modele', 'etat', 'agence', 'categorie', 'kilometrage', 'actions'];

  // Variable pour gérer le tri initial/par défaut si non géré par matSortChange
  sortAscending = true;

  // Pour gérer la désinscription des Observables lors de la destruction du composant
  private destroy$ = new Subject<void>();


  ngOnInit() {
    // 1) Récupérer les données des voitures en utilisant votre VoitureService
    // Utilisez la méthode getAll() de votre service
    this.voitureService.getAll().pipe(
      takeUntil(this.destroy$) // Pour se désinscrire proprement
    ).subscribe({
      next: (voituresList: Voiture[]) => {
        this.voitures = voituresList; // Stockez la liste complète
        // Triez initialement la liste (par exemple, par immatriculation ou marque)
        this.filteredVoitures = [...this.voitures].sort((a,b) => a.immatriculation.localeCompare(b.immatriculation)); // Exemple de tri initial par immatriculation
      },
      error: (err) => {
        console.error("Erreur lors de la récupération des voitures :", err);
        // Gérez l'erreur (affichage d'un message à l'utilisateur, etc.)
      }
    });


    // 2) vérifier rôle (si les actions dépendent du rôle Admin)
    this.authService.checkAuthStatus().pipe(
      takeUntil(this.destroy$) // Pour se désinscrire proprement
    ).subscribe(user => {
      this.isAdmin = user?.role === 'ADMIN';
    });


    // 3) filtre + reselection + tri
    // Le pipe takeUntil(this.destroy$) gère la désinscription automatique ici aussi
    this.filterControl.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(term => {
      const q = term?.toLowerCase() ?? '';
      this.filteredVoitures = this.voitures
        .filter(v => [
            v.immatriculation,
            v.marque,
            v.modele,
            v.etat, // Filtration sur l'état
            this.getAgenceNom(v), // Filtration sur le nom de l'agence (si chargée)
            this.getCategorieNom(v) // Filtration sur le nom de la catégorie (si chargée)
          ]
            .some(field => field?.toLowerCase().includes(q))
        )
        // Triez à nouveau après le filtrage (par exemple, par immatriculation)
        .sort((a,b) => a.immatriculation.localeCompare(b.immatriculation)); // Exemple de tri par défaut après filtre
    });
  }

  // Ajoutez ngOnDestroy pour compléter le Subject et désinscrire les Observables
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  // Implémentation du tri par colonne (via matSort)
  sortData(sort: Sort) {
    const data = this.filteredVoitures.slice(); // Copie du tableau pour le tri
    if (!sort.active || sort.direction === '') {
      // Si pas de tri actif ou direction vide, retour au tri par défaut (ex: par immatriculation)
      this.filteredVoitures = data.sort((a,b) => a.immatriculation.localeCompare(b.immatriculation));
      return;
    }

    this.filteredVoitures = data.sort((a, b) => {
      let valueA: any;
      let valueB: any;

      // Accéder aux valeurs potentiellement imbriquées pour le tri
      switch (sort.active) {
        case 'agence':
          valueA = this.getAgenceNom(a); // Utilise la méthode pour trier par nom d'agence
          valueB = this.getAgenceNom(b);
          break;
        case 'categorie':
          valueA = this.getCategorieNom(a); // Utilise la méthode pour trier par nom de catégorie
          valueB = this.getCategorieNom(b);
          break;
        case 'etat':
          valueA = a.etat || ''; // Trie par état (string de l'enum)
          valueB = b.etat || '';
          break;
        default: // Pour les propriétés directes comme 'immatriculation', 'marque', 'modele', 'kilometrage'
          valueA = (a as any)[sort.active];
          valueB = (b as any)[sort.active];
          break;
      }

      // Gérer les valeurs null ou undefined avant la comparaison
      const stringA = valueA != null ? valueA.toString().toLowerCase() : '';
      const stringB = valueB != null ? valueB.toString().toLowerCase() : '';

      // Comparaison standard de strings ou de valeurs (si non géré par le switch)
      const comparisonResult = stringA.localeCompare(stringB); // Utilisation de localeCompare pour string

      // Pour les nombres (comme kilometrage), comparer directement si les types sont number
      if (typeof valueA === 'number' && typeof valueB === 'number') {
        const cmpNum = valueA < valueB ? -1 : (valueA > valueB ? 1 : 0);
        return sort.direction === 'asc' ? cmpNum : -cmpNum;
      }


      return sort.direction === 'asc' ? comparisonResult : -comparisonResult;
    });
  }


  // Méthode pour trier manuellement par immatriculation (ou autre, exemple)
  sortByImmatriculation() {
    this.filteredVoitures = [...this.filteredVoitures].sort((a, b) =>
      this.sortAscending
        ? a.immatriculation.localeCompare(b.immatriculation)
        : b.immatriculation.localeCompare(a.immatriculation)
    );
    this.sortAscending = !this.sortAscending; // Inverse l'état pour le prochain clic
  }


  // Méthodes de navigation (à adapter à vos routes pour les voitures)
  goToCreateVoiture() {
    this.router.navigate(['/admin/voitures/create']);
  }

  viewDetails(id: number) {
    this.router.navigate(['/admin/voitures', id]);
  }

  editVoiture(id: number) {
    this.router.navigate(['/admin/voitures', id, 'edit']);
  }

  // Méthode utilitaire pour afficher le nom de l'agence (si la relation est chargée)
  getAgenceNom(voiture: Voiture): string {
    // Assurez-vous que votre API charge la relation 'agence' et que votre interface Voiture l'inclut
    return voiture.agence?.nom ?? 'N/A';
  }

  // Méthode utilitaire pour afficher le nom de la catégorie (si la relation est chargée)
  getCategorieNom(voiture: Voiture): string {
    // Assurez-vous que votre API charge la relation 'categorie' et que votre interface Voiture l'inclut
    return voiture.categorie?.nom ?? 'N/A';
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { Router } from '@angular/router';
import { startWith } from 'rxjs/operators';

import { ClientService, Client } from '../../services/client.service';
import { AuthService } from '../../services/auth.service';

// On importe le ProfileEditComponent standalone
import { ProfileEditComponent } from '../../pages/profile/profile-edit/profile-edit.component';

@Component({
  selector: 'app-clients-list',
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
    MatCardContent,
    ProfileEditComponent   // Embarque le composant d’édition
  ],
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss']
})
export class ClientsListComponent implements OnInit {
  private clientService = inject(ClientService);
  private authService   = inject(AuthService);
  private router        = inject(Router);

  clients: Client[] = [];
  filteredClients: Client[] = [];
  filterControl = new FormControl('');
  isAdmin = false;

  displayedColumns = ['nom','prenom','email_contact','telephone','adresse','ville','code_postal','pays','actions'];
  sortAscending = true;

  /** ID du client actuellement en cours d’édition (ou null pour fermer) */
  editingClientId: number | null = null;

  ngOnInit() {
    // 1) Récupérer tous les clients
    this.clientService.getAllClients().subscribe(res => {
      this.clients = res.clients;
      this.applyFilter(this.filterControl.value || '');
    });

    // 2) Vérifier rôle
    this.authService.checkAuthStatus().subscribe(user => {
      this.isAdmin = user?.role === 'ADMIN';
    });

    // 3) Recherche dynamique
    this.filterControl.valueChanges
      .pipe(startWith(''))
      .subscribe(term => {
        this.applyFilter(term || '');
      });
  }

  /** Applique le filtre et trie par nom */
  private applyFilter(term: string) {
    const q = term.trim().toLowerCase();
    this.filteredClients = this.clients
      .filter(c =>
        [c.nom, c.prenom, c.email_contact, c.telephone]
          .some(field => field?.toLowerCase().includes(q))
      )
      .sort((a, b) => a.nom.localeCompare(b.nom));
  }

  sortData(sort: Sort) {
    if (!sort.active || !sort.direction) {
      this.applyFilter(this.filterControl.value || '');
      return;
    }
    this.filteredClients.sort((a, b) => {
      const valA = ((a as any)[sort.active] || '').toString().toLowerCase();
      const valB = ((b as any)[sort.active] || '').toString().toLowerCase();
      const cmp  = valA < valB ? -1 : 1;
      return sort.direction === 'asc' ? cmp : -cmp;
    });
  }

  goToCreateClient() {
    this.router.navigate(['/admin/clients/create']);
  }

  viewDetails(id: number) {
    this.router.navigate(['/admin/clients', id]);
  }

  /** Lance l’édition en ligne */
  startEdit(id: number) {
    this.editingClientId = id;
  }

  /** Ferme la section d’édition */
  cancelEdit() {
    this.editingClientId = null;
  }

  /** Après sauvegarde, on raffraîchit la liste et ferme l’édition */
  onEditSaved() {
    this.editingClientId = null;
    this.clientService.getAllClients().subscribe(res => {
      this.clients = res.clients;
      this.applyFilter(this.filterControl.value || '');
    });
  }

  sortByName() {
    this.sortAscending = !this.sortAscending;
    this.filteredClients = [...this.filteredClients].sort((a, b) =>
      this.sortAscending
        ? a.nom.localeCompare(b.nom)
        : b.nom.localeCompare(a.nom)
    );
  }
}

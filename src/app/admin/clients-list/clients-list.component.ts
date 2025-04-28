import { Component, OnInit, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule }   from '@angular/forms';
import { MatTableModule }                     from '@angular/material/table';
import { MatFormFieldModule }                 from '@angular/material/form-field';
import { MatInputModule }                     from '@angular/material/input';
import { MatSortModule, Sort }                from '@angular/material/sort';
import { MatButtonModule }                    from '@angular/material/button';
import { MatCard, MatCardContent, MatCardTitle } from '@angular/material/card';
import { Router }                             from '@angular/router';

import { ClientService, Client } from '../../services/client.service';
import { AuthService }           from '../../services/auth.service';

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
    MatCardContent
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

  ngOnInit() {
    // 1) Récupérer et trier
    this.clientService.getAllClients().subscribe(res => {
      this.clients = res.clients;
      this.filteredClients = [...this.clients].sort((a,b) => a.nom.localeCompare(b.nom));
    });

    // 2) vérifier rôle
    this.authService.checkAuthStatus().subscribe(user => {
      this.isAdmin = user?.role === 'ADMIN';
    });

    // 3) filtre + reselection + tri
    this.filterControl.valueChanges.subscribe(term => {
      const q = term?.toLowerCase() ?? '';
      this.filteredClients = this.clients
        .filter(c => [c.nom, c.prenom, c.email_contact, c.telephone]
          .some(f => f?.toLowerCase().includes(q))
        )
        .sort((a,b) => a.nom.localeCompare(b.nom));
    });
  }

  sortData(sort: Sort) {
    if (!sort.active || !sort.direction) {
      this.filteredClients = [...this.clients].sort((a,b) => a.nom.localeCompare(b.nom));
      return;
    }
    this.filteredClients.sort((a, b) => {
      const valA = (a as any)[sort.active]?.toString().toLowerCase() || '';
      const valB = (b as any)[sort.active]?.toString().toLowerCase() || '';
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

  editClient(id: number) {
    this.router.navigate(['/admin/clients', id, 'edit']);
  }

  sortByName() {
    this.filteredClients = [...this.filteredClients].sort((a, b) =>
      this.sortAscending
        ? a.nom.localeCompare(b.nom)
        : b.nom.localeCompare(a.nom)
    );
    this.sortAscending = !this.sortAscending; // Inverse l'état pour le prochain clic
  }
}

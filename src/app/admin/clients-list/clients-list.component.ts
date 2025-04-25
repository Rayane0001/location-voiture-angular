import { Component, OnInit, inject } from '@angular/core';

import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSortModule, Sort } from '@angular/material/sort';

import { ClientService } from '../../services/client.service';
import {MatCard, MatCardContent, MatCardTitle} from '@angular/material/card';

@Component({
  selector: 'app-clients-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSortModule,
    MatCardTitle,
    MatCard,
    MatCardContent
],
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss']
})
export class ClientsListComponent implements OnInit {
  private clientService = inject(ClientService);

  clients: any[] = [];
  filteredClients: any[] = [];
  filterControl = new FormControl('');

  displayedColumns = ['nom', 'prenom', 'email', 'telephone', 'adresse', 'ville', 'code_postal', 'pays'];

  ngOnInit() {
    this.clientService.getAllClients().subscribe(res => {
      this.clients = res.clients;
      this.filteredClients = [...this.clients];
    });

    this.filterControl.valueChanges.subscribe(term => {
      const q = term?.toLowerCase() ?? '';
      this.filteredClients = this.clients.filter(c =>
        [c.nom, c.prenom, c.email, c.telephone]
          .some(f => f?.toLowerCase().includes(q))
      );
    });
  }

  sortData(sort: Sort) {
    if (!sort.active || sort.direction === '') {
      this.filteredClients = [...this.clients];
      return;
    }
    this.filteredClients.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      return (a[sort.active]! < b[sort.active]! ? -1 : 1) * (isAsc ? 1 : -1);
    });
  }
}

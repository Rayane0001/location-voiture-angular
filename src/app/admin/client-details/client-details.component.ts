import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ClientService, Client } from '../../services/client.service';

@Component({
  selector: 'app-client-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './client-details.component.html',
  styleUrls: ['./client-details.component.scss']
})
export class ClientDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private clientService = inject(ClientService);

  private clientSignal = signal<Client | null>(null);

  /** Expose le client pour le template */
  get client(): Client | null {
    return this.clientSignal();
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.clientService.getClientById(id).subscribe({
        next: client => this.clientSignal.set(client),
        error: err    => console.error('Erreur chargement client', err)
      });
    }
  }
}

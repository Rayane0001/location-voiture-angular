import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClientService, Client } from '../../services/client.service';

@Component({
  selector: 'app-client-details',
  standalone: true,
  imports: [],
  templateUrl: './client-details.component.html',
  styleUrls: ['./client-details.component.scss']
})
export class ClientDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private clientService = inject(ClientService);

  private clientSignal = signal<Client | null>(null);
  get client(): Client | null {
    return this.clientSignal();
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.clientService.getClientById(id).subscribe({
        next: (resp) => this.clientSignal.set(resp.client),
        error: (err) => console.error('Erreur chargement client', err)
      });
    }
  }
}

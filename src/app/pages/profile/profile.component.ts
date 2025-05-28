import { Component, OnInit, inject } from '@angular/core';
import { Observable, map }            from 'rxjs';
import { AuthService, User }         from '../../services/auth.service';
import { ClientService, Client }     from '../../services/client.service';
import { Reservation }               from '../../models/reservation.model';
import {AsyncPipe, DatePipe} from '@angular/common';
import {MatButton} from '@angular/material/button';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  imports: [
    DatePipe,
    AsyncPipe,
    MatButton
  ],
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  private auth    = inject(AuthService);
  private clientS = inject(ClientService);
  private router  = inject(Router);

  /** 1) récupère User + embedded client.locations.voiture depuis /api/me */
  user$!: Observable<User & { client?: { locations?: Reservation[] } }>;

  /** 2) récupère « Client » métier depuis /api/client */
  client$!: Observable<Client>;

  /** 3) extrait la liste des réservations du User */
  locations$!: Observable<Reservation[]>;

  ngOnInit() {
    this.user$ = this.auth.me();

    this.client$ = this.clientS.getAuthenticatedClient();

    this.locations$ = this.user$.pipe(
      map(u => u.client?.locations ?? [])
    );
  }

  editClientInfo(): void {
    this.router.navigate(['/profil/edit']);
  }
}

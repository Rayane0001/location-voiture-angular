import { Component, OnInit, inject, signal } from '@angular/core';

import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {
  private http = inject(HttpClient);
  clientData = signal<any>(null);
  isClient = signal<boolean>(false);

  ngOnInit(): void {
    this.http.get('http://localhost:8000/api/me').subscribe({
      next: (data: any) => {
        this.clientData.set(data);
        this.isClient.set(!!data?.client_id || !!data?.client);
      },
      error: (err) => console.error('Erreur lors de la récupération du profil', err)
    });
  }
}

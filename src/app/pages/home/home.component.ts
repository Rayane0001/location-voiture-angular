import { Component, inject } from '@angular/core';

import { CreateReservationComponent } from '../../client/create-reservation/create-reservation.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CreateReservationComponent,
],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  // aucun code spécifique ici
}

import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'location-voiture-angular';
  private authService = inject(AuthService);

  ngOnInit(): void {
    // Si un token est présent, on restaure le profil utilisateur
    const token = this.authService.getToken();
    if (token) {
      this.authService.me().subscribe({
        // En cas d’erreur (token invalide/expiré), on purge l’auth
        error: () => this.authService.logout().subscribe()
      });
    }
  }
}

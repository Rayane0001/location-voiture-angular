import { Component, inject, computed } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  private authService = inject(AuthService);

  // Expose dans le template
  get auth() {
    return this.authService;
  }

  isAgent   = computed(() => this.authService.getCurrentUser()?.role === 'AGENT');
  isAdmin   = computed(() => this.authService.getCurrentUser()?.role === 'ADMIN');
  isAgentOrAdmin = computed(() => this.isAgent() || this.isAdmin());

  logout(): void {
    this.authService.logout().subscribe(() => {
      // Redirection manuelle pour forcer reload
      location.href = '/';
    });
  }
}

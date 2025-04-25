import { Component, inject, computed } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  authService = inject(AuthService);

  isAgent = computed(() => this.authService.currentUser()?.role === 'AGENT');
  isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  isClient = computed(() => this.authService.currentUser()?.role === 'CLIENT');
  isAgentOrAdmin = computed(() => this.isAgent() || this.isAdmin());

  logout(): void {
    this.authService.logout().subscribe(() => {
      location.reload();
    });
  }
}

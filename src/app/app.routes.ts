import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { DashboardComponent as AdminDashboardComponent } from './admin/dashboard/dashboard.component'; // Alias pour clarté

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'profil', component: ProfileComponent }, // À protéger avec AuthGuard plus tard
  { path: 'admin/clients', component: AdminDashboardComponent }, // À protéger, placeholder
  { path: 'admin/reservations', component: AdminDashboardComponent }, // À protéger, placeholder
  { path: 'admin/voitures', component: AdminDashboardComponent }, // À protéger, placeholder

  // Redirection pour les routes inconnues (optionnel, mais recommandé)
  { path: '**', redirectTo: '' }
];

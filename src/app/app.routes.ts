import { Routes } from '@angular/router';

import { HomeComponent }             from './pages/home/home.component';
import { LoginComponent }            from './auth/login/login.component';
import { RegisterComponent }         from './auth/register/register.component';
import { ProfileComponent }          from './pages/profile/profile.component';
import { AboutComponent }            from './pages/about/about.component';
import { ContactComponent }          from './pages/contact/contact.component';
import { LegalNoticeComponent }      from './pages/legal/legal-notice.component';

import { authGuard }                 from './guards/auth.guard';

import { ClientsListComponent }      from './admin/clients-list/clients-list.component';
import { ClientDetailsComponent }    from './admin/client-details/client-details.component';
import { ClientEditComponent }       from './admin/client-edit/client-edit.component';

// Réservations (client)
import { CreateReservationComponent }   from './client/create-reservation/create-reservation.component';
import { ReservationsListComponent }    from './client/reservations-list/reservations-list.component';
import { ReservationDetailsComponent }  from './client/reservation-details/reservation-details.component';
import { UpdateReservationComponent }   from './client/update-reservation/update-reservation.component';
import { DeleteReservationComponent }   from './client/delete-reservation/delete-reservation.component';

// Réservations (admin)
import { ReservationsAdminComponent }   from './admin/reservations/reservations-admin/reservations-admin.component';

export const routes: Routes = [
  // pages publiques
  { path: '',                 component: HomeComponent },
  { path: 'login',            component: LoginComponent },
  { path: 'register',         component: RegisterComponent },
  { path: 'a-propos',         component: AboutComponent },
  { path: 'contact',          component: ContactComponent },
  { path: 'mentions-legales', component: LegalNoticeComponent },

  // profil
  { path: 'profil',           component: ProfileComponent, canActivate: [authGuard] },

  // Admin / Agent > gestion des clients
  { path: 'admin/clients',         component: ClientsListComponent,     canActivate: [authGuard] },
  { path: 'admin/clients/create',  component: ClientEditComponent,      canActivate: [authGuard] },
  { path: 'admin/clients/:id',     component: ClientDetailsComponent,   canActivate: [authGuard] },
  { path: 'admin/clients/:id/edit',component: ClientEditComponent,      canActivate: [authGuard] },

  // Admin / Agent > gestion des réservations (centralisé ici)
  { path: 'admin/reservations',           component: ReservationsAdminComponent,    canActivate: [authGuard] },
  { path: 'admin/reservations/:id',       component: ReservationDetailsComponent,   canActivate: [authGuard] },
  { path: 'admin/reservations/:id/edit',  component: UpdateReservationComponent,    canActivate: [authGuard] },
  { path: 'admin/reservations/:id/delete',component: DeleteReservationComponent,    canActivate: [authGuard] },

  // Client connecté > mes réservations
  { path: 'client/reservations',           component: ReservationsListComponent,    canActivate: [authGuard] },
  { path: 'client/reservations/create',    component: CreateReservationComponent,   canActivate: [authGuard] },
  { path: 'client/reservations/:id',       component: ReservationDetailsComponent,  canActivate: [authGuard] },
  { path: 'client/reservations/:id/edit',  component: UpdateReservationComponent,   canActivate: [authGuard] },
  { path: 'client/reservations/:id/delete',component: DeleteReservationComponent,   canActivate: [authGuard] },

  // fallback
  { path: '**', redirectTo: '' }
];

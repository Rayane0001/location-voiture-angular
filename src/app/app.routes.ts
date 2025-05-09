import { Routes } from '@angular/router';

import { HomeComponent }            from './pages/home/home.component';
import { LoginComponent }           from './auth/login/login.component';
import { RegisterComponent }        from './auth/register/register.component';
import { ProfileComponent }         from './pages/profile/profile.component';
import { ProfileEditComponent }     from './pages/profile/profile-edit/profile-edit.component';
import { AboutComponent }           from './pages/about/about.component';
import { ContactComponent }         from './pages/contact/contact.component';
import { LegalNoticeComponent }     from './pages/legal/legal-notice.component';

import { authGuard }                from './guards/auth.guard';

import { ClientsListComponent }     from './admin/clients-list/clients-list.component';
import { ClientDetailsComponent }   from './admin/client-details/client-details.component';

import { ReservationsAdminComponent }  from './admin/reservations/reservations-admin/reservations-admin.component';

import { ReservationsClientComponent } from './client/reservations-client/reservations-client.component';
import { CreateReservationComponent }  from './client/create-reservation/create-reservation.component';
import { ReservationsListComponent }   from './client/reservations-list/reservations-list.component';
import { ReservationDetailsComponent } from './client/reservation-details/reservation-details.component';
import { UpdateReservationComponent }  from './client/update-reservation/update-reservation.component';
import { DeleteReservationComponent }  from './client/delete-reservation/delete-reservation.component';

import { WithdrawComponent }         from './agent/withdraw/withdraw.component';
import { ReturnComponent }           from './agent/return/return.component';
import { VoituresListComponent }     from './admin/voitures-list/voitures-list.component';

export const routes: Routes = [
  // Pages publiques
  { path: '',                   component: HomeComponent },
  { path: 'login',              component: LoginComponent },
  { path: 'register',           component: RegisterComponent },
  { path: 'a-propos',           component: AboutComponent },
  { path: 'contact',            component: ContactComponent },
  { path: 'mentions-legales',   component: LegalNoticeComponent },

  // Profil client
  { path: 'profil',             component: ProfileComponent,    canActivate: [authGuard] },
  { path: 'profil/edit',        component: ProfileEditComponent, canActivate: [authGuard] },

  // Admin / Agent > gestion des clients
  { path: 'admin/clients',          component: ClientsListComponent,   canActivate: [authGuard] },
  { path: 'admin/clients/create',   component: ProfileEditComponent,   canActivate: [authGuard] },
  { path: 'admin/clients/:id',      component: ClientDetailsComponent, canActivate: [authGuard] },
  { path: 'admin/clients/:id/edit', component: ProfileEditComponent,   canActivate: [authGuard] },

  // Admin / Agent > gestion des réservations (wrapper)
  {
    path: 'admin/reservations',
    component: ReservationsAdminComponent,
    canActivate: [authGuard]
  },
  { path: 'admin/reservations/:id',      component: ReservationsAdminComponent, canActivate: [authGuard] },
  { path: 'admin/reservations/:id/edit', component: ReservationsAdminComponent, canActivate: [authGuard] },
  { path: 'admin/reservations/:id/delete', component: ReservationsAdminComponent, canActivate: [authGuard] },

  // Client connecté > gestion de ses réservations (wrapper)
  {
    path: 'client/reservations',
    component: ReservationsClientComponent,
    canActivate: [authGuard]
  },
  { path: 'client/reservations/create', component: ReservationsClientComponent, canActivate: [authGuard] },
  { path: 'client/reservations/:id',    component: ReservationsClientComponent, canActivate: [authGuard] },
  { path: 'client/reservations/:id/edit',   component: ReservationsClientComponent, canActivate: [authGuard] },
  { path: 'client/reservations/:id/delete', component: ReservationsClientComponent, canActivate: [authGuard] },

  // Agent / Admin > Retrait de véhicule
  {
    path: 'agent/withdraw/:id',
    component: WithdrawComponent,
    canActivate: [authGuard],
    data: { roles: ['Agent', 'Admin'] }
  },

  // Agent / Admin > Retour de véhicule
  {
    path: 'agent/return/:id',
    component: ReturnComponent,
    canActivate: [authGuard],
    data: { roles: ['Agent','Admin'] }
  },

  // fallback
  { path: '**', redirectTo: '' }
];

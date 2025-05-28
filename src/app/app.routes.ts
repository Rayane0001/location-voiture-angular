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

import { WithdrawComponent }         from './agent/withdraw/withdraw.component';
import { ReturnComponent }           from './agent/return/return.component';
import { VoituresListComponent }     from './admin/voitures-list/voitures-list.component';

export const routes: Routes = [
  // Pages publiques
  { path: '',                 component: HomeComponent },
  { path: 'login',            component: LoginComponent },
  { path: 'register',         component: RegisterComponent },
  { path: 'a-propos',         component: AboutComponent },
  { path: 'contact',          component: ContactComponent },
  { path: 'mentions-legales', component: LegalNoticeComponent },

  // Profil client (seulement Client)
  {
    path: 'profil',
    component: ProfileComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },
  {
    path: 'profil/edit',
    component: ProfileEditComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },

  { path: 'admin/voitures',
    component: VoituresListComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },


  // Admin / Agent > gestion des clients
  {
    path: 'admin/clients',
    component: ClientsListComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/clients/create',
    component: ProfileEditComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/clients/:id',
    component: ClientDetailsComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/clients/:id/edit',
    component: ProfileEditComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },

  // Admin / Agent > gestion des réservations (wrapper)
  {
    path: 'admin/reservations',
    component: ReservationsAdminComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/reservations/:id',
    component: ReservationsAdminComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/reservations/:id/edit',
    component: ReservationsAdminComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },
  {
    path: 'admin/reservations/:id/delete',
    component: ReservationsAdminComponent,
    canActivate: [authGuard],
    data: { roles: ['Admin', 'Agent'] }
  },

  // Client connecté > gestion de ses réservations (Client uniquement)
  {
    path: 'client/reservations',
    component: ReservationsClientComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },
  {
    path: 'client/reservations/create',
    component: ReservationsClientComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },
  {
    path: 'client/reservations/:id',
    component: ReservationsClientComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },
  {
    path: 'client/reservations/:id/edit',
    component: ReservationsClientComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },
  {
    path: 'client/reservations/:id/delete',
    component: ReservationsClientComponent,
    canActivate: [authGuard],
    data: { roles: ['Client'] }
  },

  // Agent / Admin > Retrait de véhicule
  {
    path: 'agent/withdraw/:id',
    component: WithdrawComponent,
    canActivate: [authGuard],
    data: { roles: ['Agent', 'Admin'] }
  },
  {
    path: 'agent/return/:id',
    component: ReturnComponent,
    canActivate: [authGuard],
    data: { roles: ['Agent', 'Admin'] }
  },

  // fallback
  { path: '**', redirectTo: '' }
];

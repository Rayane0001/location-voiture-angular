import { Routes } from '@angular/router';
import { HomeComponent }            from './pages/home/home.component';
import { LoginComponent }           from './auth/login/login.component';
import { RegisterComponent }        from './auth/register/register.component';
import { ProfileComponent }         from './pages/profile/profile.component';
import { AboutComponent }           from './pages/about/about.component';
import { ContactComponent }         from './pages/contact/contact.component';
import { LegalNoticeComponent }     from './pages/legal/legal-notice.component';
import { authGuard }                from './guards/auth.guard';
import { ClientsListComponent }     from './admin/clients-list/clients-list.component';
import { ClientDetailsComponent }   from './admin/client-details/client-details.component';
import { ClientEditComponent }      from './admin/client-edit/client-edit.component';

export const routes: Routes = [
  { path: '',                   component: HomeComponent },
  { path: 'login',              component: LoginComponent },
  { path: 'register',           component: RegisterComponent },
  { path: 'a-propos',           component: AboutComponent },
  { path: 'contact',            component: ContactComponent },
  { path: 'mentions-legales',   component: LegalNoticeComponent },

  { path: 'profil',             component: ProfileComponent, canActivate: [authGuard] },

  // Admin / Agent
  { path: 'admin/clients',        component: ClientsListComponent,   canActivate: [authGuard] },
  { path: 'admin/clients/create', component: ClientEditComponent,   canActivate: [authGuard] },
  { path: 'admin/clients/:id',    component: ClientDetailsComponent, canActivate: [authGuard] },
  { path: 'admin/clients/:id/edit', component: ClientEditComponent,   canActivate: [authGuard] },

  { path: '**', redirectTo: '' }
];

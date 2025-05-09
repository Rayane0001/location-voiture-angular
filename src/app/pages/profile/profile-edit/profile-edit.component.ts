// src/app/pages/profile/profile-edit/profile-edit.component.ts

import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService, Client } from '../../../services/client.service';
import { forkJoin, of, Observable } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

import { MatButtonModule }         from '@angular/material/button';
import { MatFormFieldModule }      from '@angular/material/form-field';
import { MatInputModule }          from '@angular/material/input';
import { MatCardModule }           from '@angular/material/card';
import { MatDatepickerModule }     from '@angular/material/datepicker';
import { MatNativeDateModule }     from '@angular/material/core';
import { MatDividerModule }        from '@angular/material/divider';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDividerModule
  ],
  templateUrl: './profile-edit.component.html',
  styleUrls: ['./profile-edit.component.scss']
})
export class ProfileEditComponent implements OnInit {
  clientForm!: FormGroup;
  client!: Client;
  clientId!: number;
  protected isEdit = false;

  private fb            = inject(FormBuilder);
  public  router        = inject(Router);
  private clientService = inject(ClientService);

  ngOnInit() {
    this.buildForm();

    this.clientService.getAuthenticatedClient().pipe(
      catchError(err => {
        console.error('Erreur récupération client connecté', err);
        return of(null);
      })
    ).subscribe(client => {
      if (client) {
        this.client = client;
        this.clientId = client.id_client;
        this.isEdit = true;
        this.patchForm(client);
      }
    });
  }

  private buildForm() {
    this.clientForm = this.fb.group({
      nom:                     ['', Validators.required],
      prenom:                  ['', Validators.required],
      adresse:                 ['', Validators.required],
      code_postal:             ['', Validators.required],
      ville:                   ['', Validators.required],
      pays:                    ['', Validators.required],
      telephone:               ['', Validators.required],
      email_contact:           ['', [Validators.required, Validators.email]],
      date_naissance:          [null, Validators.required],
      num_permis:              [''],
      date_delivrance_permis:  [null],
      pays_delivrance_permis:  [''],
      adresse_facturation:     [''],
      code_postal_facturation: [''],
      ville_facturation:       [''],
      pays_facturation:        ['']
    });
  }

  private patchForm(c: Client) {
    this.clientForm.patchValue({
      nom:                     c.nom,
      prenom:                  c.prenom,
      adresse:                 c.adresse,
      code_postal:             c.code_postal,
      ville:                   c.ville,
      pays:                    c.pays,
      telephone:               c.telephone,
      email_contact:           c.email_contact,
      date_naissance:          c.date_naissance ? new Date(c.date_naissance) : null,
      num_permis:              c.num_permis,
      date_delivrance_permis:  c.date_delivrance_permis ? new Date(c.date_delivrance_permis) : null,
      pays_delivrance_permis:  c.pays_delivrance_permis,
      adresse_facturation:     c.adresse_facturation,
      code_postal_facturation: c.code_postal_facturation,
      ville_facturation:       c.ville_facturation,
      pays_facturation:        c.pays_facturation
    });
  }

  onSubmit() {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }

    const vals = this.clientForm.value;

    // 1) Mise à jour des infos générales
    const updateGeneral$ = this.clientService.updateClient(this.clientId, {
      nom: vals.nom,
      prenom: vals.prenom,
      adresse: vals.adresse,
      code_postal: vals.code_postal,
      ville: vals.ville,
      pays: vals.pays,
      telephone: vals.telephone,
      email_contact: vals.email_contact
    }).pipe(
      catchError(err => {
        console.error('Erreur update général', err);
        return of(null);
      })
    );

    // 2) Mise à jour du conducteur (si au moins un champ conducteur rempli)
    let updateConductor$: Observable<any> = of(null);
    if (vals.num_permis || vals.date_naissance) {
      updateConductor$ = this.clientService.updateConductorInfo(this.clientId, {
        date_naissance: vals.date_naissance,
        numero_permis: vals.num_permis,
        date_permis: vals.date_delivrance_permis,
        pays_permis: vals.pays_delivrance_permis
      }).pipe(
        catchError(err => {
          console.error('Erreur update conducteur', err);
          return of(null);
        })
      );
    }

    // 3) Mise à jour de la facturation (si au moins un champ facturation rempli)
    let updateBilling$: Observable<any> = of(null);
    if (vals.adresse_facturation || vals.code_postal_facturation) {
      updateBilling$ = this.clientService.updateFacturationInfo(this.clientId, {
        adresse_de_facturation: vals.adresse_facturation,
        code_postal: vals.code_postal_facturation,
        ville: vals.ville_facturation,
        pays: vals.pays_facturation
      }).pipe(
        catchError(err => {
          console.error('Erreur update facturation', err);
          return of(null);
        })
      );
    }

    forkJoin([updateGeneral$, updateConductor$, updateBilling$]).pipe(
      switchMap(() => this.clientService.getAuthenticatedClient())
    ).subscribe(() => {
      this.router.navigate(['/profil']);
    });
  }

  /** Pour le template */
  get f() {
    return this.clientForm.controls;
  }
}

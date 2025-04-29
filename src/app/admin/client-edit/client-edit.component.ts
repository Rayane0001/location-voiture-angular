import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientService, Client } from '../../services/client.service';

import { MatButtonModule }         from '@angular/material/button';
import { MatFormFieldModule }      from '@angular/material/form-field';
import { MatInputModule }          from '@angular/material/input';
import { MatCardModule }           from '@angular/material/card';
import { MatDatepickerModule }     from '@angular/material/datepicker';
import { MatNativeDateModule }     from '@angular/material/core';
import { MatDividerModule }        from '@angular/material/divider';

@Component({
  selector: 'app-client-edit',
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
  templateUrl: './client-edit.component.html',
  styleUrls: ['./client-edit.component.scss']
})
export class ClientEditComponent implements OnInit {
  clientForm!: FormGroup;
  client: Client | null = null;
  isEdit = false;
  clientId!: number;

  private fb            = inject(FormBuilder);
  private route         = inject(ActivatedRoute);
  public  router        = inject(Router);
  private clientService = inject(ClientService);

  ngOnInit() {
    this.buildForm();
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit   = true;
      this.clientId = +idParam;
      this.loadClient(this.clientId);
    }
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

  private loadClient(id: number) {
    this.clientService.getClientById(id).subscribe({
      next: ({ client }) => {
        this.client = client;
        this.clientForm.patchValue({
          ...client,
          date_naissance: client.date_naissance ? new Date(client.date_naissance) : null,
          date_delivrance_permis: client.date_delivrance_permis
            ? new Date(client.date_delivrance_permis)
            : null
        });
      },
      error: err => console.error('Erreur chargement client', err)
    });
  }

  onSubmit() {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      return;
    }
    const payload = this.clientForm.value;
    const op = this.isEdit
      ? this.clientService.updateClient(this.clientId, payload)
      : this.clientService.createClient(payload);

    op.subscribe({
      next: () => this.router.navigate(['/admin/clients']),
      error: err => console.error('Erreur sauvegarde client', err)
    });
  }

  /** Pour le template */
  get f() {
    return this.clientForm.controls;
  }
}

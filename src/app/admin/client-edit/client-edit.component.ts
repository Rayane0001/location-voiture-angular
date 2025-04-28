import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClientService, Client } from '../../services/client.service';

@Component({
  selector: 'app-client-edit',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './client-edit.component.html',
  styleUrls: ['./client-edit.component.scss']
})
export class ClientEditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);

  clientForm!: FormGroup;
  private clientSignal = signal<Client | null>(null);

  /** Pour récupérer les valeurs */
  get client(): Client | null {
    return this.clientSignal();
  }

  ngOnInit(): void {
    // 1) Initialisation du formulaire
    this.clientForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      telephone: ['', Validators.required],
      date_naissance: [null],
      num_permis: [''],
      date_permis: [null],
      pays_permis: [''],
      adresse_facturation: [''],
      code_postal_facturation: [''],
      ville_facturation: [''],
      pays_facturation: [''],
      email_contact: ['', [Validators.required, Validators.email]]
    });

    // 2) Chargement du client
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      console.error('ID manquant');
      return;
    }
    const id = +idParam;
    this.clientService.getClientById(id).subscribe({
      next: c => {
        this.clientSignal.set(c);
        // Pré-remplir le form avec les données existantes
        this.clientForm.patchValue({
          nom: c.nom,
          prenom: c.prenom,
          telephone: c.telephone,
          date_naissance: c.date_naissance,
          num_permis: c.num_permis,
          date_permis: c.date_delivrance_permis,
          pays_permis: c.pays_delivrance_permis,
          adresse_facturation: c.adresse_facturation,
          code_postal_facturation: c.code_postal_facturation,
          ville_facturation: c.ville_facturation,
          pays_facturation: c.pays_facturation,
          email_contact: c.email_contact
        });
      },
      error: err => console.error('Erreur chargement client', err)
    });
  }

  onSubmit(): void {
    if (this.clientForm.invalid || !this.client) {
      return;
    }
    const id = this.client.id_client;
    this.clientService
      .updateClient(id, this.clientForm.value)
      .subscribe({
        next: updated => {
          console.log('Client mis à jour', updated);
          // retourne à la liste ou détail
          this.router.navigate(['/admin/clients', id]);
        },
        error: err => {
          console.error('Erreur update client', err);
        }
      });
  }
}

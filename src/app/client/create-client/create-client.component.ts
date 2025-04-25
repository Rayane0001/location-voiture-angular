import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { ClientService } from '../../services/client.service';

@Component({
  selector: 'app-create-client',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule
],
  templateUrl: './create-client.component.html',
  styleUrls: ['./create-client.component.scss']
})
export class CreateClientComponent implements OnInit {
  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);
  private router = inject(Router);

  clientForm!: FormGroup;
  createdClientId!: number;

  ngOnInit() {
    this.clientForm = this.fb.group({
      infoClient: this.fb.group({
        nom: ['', Validators.required],
        prenom: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        adresse: ['', Validators.required],
        ville: ['', Validators.required],
        code_postal: ['', Validators.required],
        pays: ['', Validators.required],
        telephone: ['', Validators.required]
      }),
      infoPermis: this.fb.group({
        date_naissance: ['', Validators.required],
        numero_permis: ['', Validators.required],
        date_permis: ['', Validators.required],
        date_validite_permis: ['', Validators.required],
        pays_permis: ['', Validators.required]
      }),
      infoFacturation: this.fb.group({
        adresse_facturation: [''],
        code_postal_facturation: [''],
        ville_facturation: [''],
        pays_facturation: ['']
      }),
      infoUser: this.fb.group({
        name: [''],
        user_email: ['', Validators.email],
        password: [''],
        confirm_password: ['']
      })
    });
  }

  // Getters typés pour éviter le | null en template
  get infoClient(): FormGroup {
    return this.clientForm.get('infoClient') as FormGroup;
  }
  get infoPermis(): FormGroup {
    return this.clientForm.get('infoPermis') as FormGroup;
  }
  get infoFacturation(): FormGroup {
    return this.clientForm.get('infoFacturation') as FormGroup;
  }
  get infoUser(): FormGroup {
    return this.clientForm.get('infoUser') as FormGroup;
  }

  onStep1Next(stepper: any) {
    this.clientService.registerClient(this.infoClient.value).subscribe({
      next: resp => {
        this.createdClientId = resp.client.id_client;
        stepper.next();
      },
      error: err => console.error(err)
    });
  }

  onStep2Next(stepper: any) {
    this.clientService.updateConductorInfo(this.createdClientId, this.infoPermis.value).subscribe({
      next: () => stepper.next(),
      error: err => console.error(err)
    });
  }

  onStep3Next(stepper: any) {
    this.clientService.updateFacturationInfo(this.createdClientId, this.infoFacturation.value).subscribe({
      next: () => stepper.next(),
      error: err => console.error(err)
    });
  }

  submitForm() {
    const u = this.infoUser.value;
    if (u.user_email && u.password === u.confirm_password) {
      // appel auth s'il y a email+mot de passe
      this.clientService.createAuthUser(this.createdClientId, {
        email: u.user_email,
        mot_de_passe: u.password
      }).subscribe({
        next: () => this.router.navigate(['/admin/clients']),
        error: (err: any) => console.error(err)
      });
    } else {
      // pas d'utilisateur => retour liste
      this.router.navigate(['/admin/clients']);
    }
  }
}

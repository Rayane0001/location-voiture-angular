import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService, ClientPhases } from '../../services/client.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  errorMessage: string | null = null;

  private fb = inject(FormBuilder);
  private clientService = inject(ClientService);
  private router = inject(Router);

  ngOnInit(): void {
    this.registerForm = this.fb.group(
        {
          // Phase identification
          nom:              ['', Validators.required],
          prenom:           ['', Validators.required],
          email_contact:    ['', [Validators.required, Validators.email]],
          telephone:        ['', Validators.required],
          adresse:          ['', Validators.required],
          code_postal:      ['', Validators.required],
          ville:            ['', Validators.required],
          pays:             ['', Validators.required],
          date_naissance:   [null, Validators.required],

          // Phase conducteur
          numero_permis:    ['', Validators.required],
          date_permis:      [null, Validators.required],
          pays_permis:      ['', Validators.required],

          // Phase facturation
          adresse_facturation:     ['', Validators.required],
          code_postal_facturation: ['', Validators.required],
          ville_facturation:       ['', Validators.required],
          pays_facturation:        ['', Validators.required],

          // Phase création user
          password:         ['', [Validators.required, Validators.minLength(8)]],
          passwordConfirm:  ['', Validators.required]
        },
        {
          validators: [ this.matchPasswords('password', 'passwordConfirm') ]
        }
    );
  }

  private matchPasswords(pw: string, pwConfirm: string) {
    return (group: FormGroup) => {
      const p = group.controls[pw];
      const c = group.controls[pwConfirm];
      return p.value === c.value ? null : { mismatch: true };
    };
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const v = this.registerForm.value;
    const payload: ClientPhases = {
      nom:                     v.nom,
      prenom:                  v.prenom,
      adresse:                 v.adresse,
      code_postal:             v.code_postal,
      ville:                   v.ville,
      pays:                    v.pays,
      telephone:               v.telephone,
      email_contact:           v.email_contact,
      date_naissance:          v.date_naissance,

      numero_permis:           v.numero_permis,
      date_permis:             v.date_permis,
      pays_permis:             v.pays_permis,

      adresse_facturation:     v.adresse_facturation,
      code_postal_facturation: v.code_postal_facturation,
      ville_facturation:       v.ville_facturation,
      pays_facturation:        v.pays_facturation,

      mot_de_passe:            v.password
    };

    this.clientService.registerFullClient(payload).subscribe({
      next: () => this.router.navigate(['/login']),
      error: (err: any) => {
        this.errorMessage = err.error?.message || 'Erreur lors de l\'inscription';
      }
    });
  }
}
